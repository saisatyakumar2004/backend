const jwt = require("jsonwebtoken");

/**
 * Generates a signed JWT for a given user id.
 * @param {string} userId
 * @returns {string} signed JWT
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

/**
 * Returns the options used when setting the JWT as an HttpOnly cookie.
 * Centralized here so login/register/logout stay in sync.
 */
const getCookieOptions = () => {
  const days = Number(process.env.JWT_COOKIE_EXPIRES_IN) || 7;
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    expires: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
  };
};

module.exports = { generateToken, getCookieOptions };
