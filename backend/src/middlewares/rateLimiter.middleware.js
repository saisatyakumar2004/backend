const rateLimit = require("express-rate-limit");

/**
 * General API rate limiter applied to all /api routes.
 */
const apiLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again later",
    errors: [],
  },
});

/**
 * Stricter limiter for sensitive auth endpoints (login/register) to
 * mitigate brute-force and credential-stuffing attacks.
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later",
    errors: [],
  },
});

module.exports = { apiLimiter, authLimiter };
