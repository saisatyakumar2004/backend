const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const userService = require("../services/user.service");
const Task = require("../models/Task.model");
const ApiError = require("../utils/ApiError");
const { MESSAGES } = require("../constants");

/**
 * @route   GET /api/v1/users
 * @access  Private (admin only)
 */
const getUsers = asyncHandler(async (req, res) => {
  const { users, pagination } = await userService.listUsers(req.query);
  new ApiResponse(200, "Users fetched successfully", { users, pagination }).send(res);
});

/**
 * @route   GET /api/v1/users/:id
 * @access  Private (admin only)
 */
const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  new ApiResponse(200, "User fetched successfully", { user }).send(res);
});

/**
 * @route   DELETE /api/v1/users/tasks/:id
 * @access  Private (admin only)
 * Allows an admin to delete any user's task.
 */
const deleteAnyTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    throw ApiError.notFound(MESSAGES.TASK_NOT_FOUND);
  }
  await task.deleteOne();
  new ApiResponse(200, MESSAGES.TASK_DELETED, {}).send(res);
});

module.exports = { getUsers, getUserById, deleteAnyTask };
