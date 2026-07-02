const User = require("../models/User.model");
const ApiError = require("../utils/ApiError");
const { generateToken } = require("../utils/generateToken");
const { MESSAGES, ROLES } = require("../constants");

/**
 * Registers a new user.
 * NOTE: role is intentionally NOT accepted from client input here to
 * prevent privilege escalation (a user registering themselves as admin).
 * Admin accounts should be created by an existing admin or seeded directly.
 */
const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw ApiError.conflict(MESSAGES.USER_EXISTS);
  }

  const user = await User.create({
    name,
    email,
    password,
    role: ROLES.USER,
  });

  const token = generateToken(user._id);

  return { user: user.toSafeObject(), token };
};

/**
 * Authenticates a user with email + password and returns a signed JWT.
 */
const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized(MESSAGES.INVALID_CREDENTIALS);
  }

  const token = generateToken(user._id);

  return { user: user.toSafeObject(), token };
};

/**
 * Fetches the profile of the currently authenticated user.
 */
const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound(MESSAGES.USER_NOT_FOUND);
  }
  return user.toSafeObject();
};

module.exports = { registerUser, loginUser, getProfile };
