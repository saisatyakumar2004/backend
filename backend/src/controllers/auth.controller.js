const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const authService = require("../services/auth.service");
const { getCookieOptions } = require("../utils/generateToken");
const { MESSAGES, COOKIE_NAME } = require("../constants");

/**
 * @route   POST /api/v1/auth/register
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const { user, token } = await authService.registerUser({ name, email, password });

  res.cookie(COOKIE_NAME, token, getCookieOptions());

  new ApiResponse(201, MESSAGES.REGISTER_SUCCESS, { user, token }).send(res);
});

/**
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { user, token } = await authService.loginUser({ email, password });

  res.cookie(COOKIE_NAME, token, getCookieOptions());

  new ApiResponse(200, MESSAGES.LOGIN_SUCCESS, { user, token }).send(res);
});

/**
 * @route   GET /api/v1/auth/profile
 * @access  Private
 */
const profile = asyncHandler(async (req, res) => {
  const user = await authService.getProfile(req.user._id);
  new ApiResponse(200, MESSAGES.PROFILE_FETCHED, { user }).send(res);
});

/**
 * @route   POST /api/v1/auth/logout
 * @access  Private
 */
const logout = asyncHandler(async (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });

  new ApiResponse(200, MESSAGES.LOGOUT_SUCCESS, {}).send(res);
});

module.exports = { register, login, profile, logout };
