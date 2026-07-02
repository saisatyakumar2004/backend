const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const User = require("../models/User.model");
const { MESSAGES, COOKIE_NAME } = require("../constants");

/**
 * Verifies the JWT (from the HttpOnly cookie or the Authorization header)
 * and attaches the authenticated user to req.user.
 */
const authenticate = asyncHandler(async (req, res, next) => {
  let token;

  if (req.cookies && req.cookies[COOKIE_NAME]) {
    token = req.cookies[COOKIE_NAME];
  } else if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    throw ApiError.unauthorized("Not authenticated. Please log in");
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await User.findById(decoded.id);
  if (!user) {
    throw ApiError.unauthorized("User belonging to this token no longer exists");
  }

  req.user = user;
  next();
});

/**
 * Restricts access to users with one of the allowed roles.
 * Usage: authorize("admin") or authorize("admin", "user")
 * Must be used after `authenticate`.
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized(MESSAGES.UNAUTHORIZED));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden(MESSAGES.FORBIDDEN));
    }

    next();
  };
};

module.exports = { authenticate, authorize };
