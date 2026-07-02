const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const taskService = require("../services/task.service");
const { MESSAGES } = require("../constants");

/**
 * @route   POST /api/v1/tasks
 * @access  Private
 */
const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.user._id, req.body);
  new ApiResponse(201, MESSAGES.TASK_CREATED, { task }).send(res);
});

/**
 * @route   GET /api/v1/tasks
 * @access  Private (users see their own tasks, admins see all)
 */
const getTasks = asyncHandler(async (req, res) => {
  const { tasks, pagination } = await taskService.listTasks(req.user, req.query);
  new ApiResponse(200, MESSAGES.TASKS_FETCHED, { tasks, pagination }).send(res);
});

/**
 * @route   GET /api/v1/tasks/:id
 * @access  Private (owner or admin)
 */
const getTaskById = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user);
  new ApiResponse(200, MESSAGES.TASK_FETCHED, { task }).send(res);
});

/**
 * @route   PUT /api/v1/tasks/:id
 * @access  Private (owner or admin)
 */
const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.user, req.body);
  new ApiResponse(200, MESSAGES.TASK_UPDATED, { task }).send(res);
});

/**
 * @route   DELETE /api/v1/tasks/:id
 * @access  Private (owner or admin)
 */
const deleteTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.params.id, req.user);
  new ApiResponse(200, MESSAGES.TASK_DELETED, {}).send(res);
});

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask };
