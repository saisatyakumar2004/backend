const Task = require("../models/Task.model");
const ApiError = require("../utils/ApiError");
const { MESSAGES, ROLES } = require("../constants");

/**
 * Creates a task owned by the given user.
 */
const createTask = async (userId, payload) => {
  const task = await Task.create({ ...payload, user: userId });
  return task;
};

/**
 * Builds a Mongo query object from request query params.
 * Regular users are always scoped to their own tasks; admins may pass
 * no restriction and see everything (task list route decides that).
 */
const buildFilter = ({ userId, status, priority, search }) => {
  const filter = {};

  if (userId) filter.user = userId;
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) filter.$text = { $search: search };

  return filter;
};

/**
 * Lists tasks with pagination, filtering, searching and sorting.
 * If `requester` is not an admin, results are always scoped to their
 * own tasks regardless of any other query params.
 */
const listTasks = async (requester, queryParams) => {
  const page = Math.max(Number(queryParams.page) || 1, 1);
  const limit = Math.min(Math.max(Number(queryParams.limit) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const isAdmin = requester.role === ROLES.ADMIN;

  const filter = buildFilter({
    userId: isAdmin ? undefined : requester._id,
    status: queryParams.status,
    priority: queryParams.priority,
    search: queryParams.search,
  });

  const sortParam = queryParams.sort || "-createdAt";
  const sort = sortParam
    .split(",")
    .map((field) => field.trim())
    .join(" ");

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate("user", "name email")
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Task.countDocuments(filter),
  ]);

  return {
    tasks,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
};

/**
 * Fetches a single task, enforcing ownership unless the requester is an admin.
 */
const getTaskById = async (taskId, requester) => {
  const task = await Task.findById(taskId).populate("user", "name email");

  if (!task) {
    throw ApiError.notFound(MESSAGES.TASK_NOT_FOUND);
  }

  const isOwner = task.user._id.toString() === requester._id.toString();
  const isAdmin = requester.role === ROLES.ADMIN;

  if (!isOwner && !isAdmin) {
    throw ApiError.forbidden(MESSAGES.FORBIDDEN);
  }

  return task;
};

/**
 * Updates a task, enforcing ownership. Admins may update any task's
 * status per the CRUD spec ownership is required for regular users.
 */
const updateTask = async (taskId, requester, updates) => {
  const task = await Task.findById(taskId);

  if (!task) {
    throw ApiError.notFound(MESSAGES.TASK_NOT_FOUND);
  }

  const isOwner = task.user.toString() === requester._id.toString();
  const isAdmin = requester.role === ROLES.ADMIN;

  if (!isOwner && !isAdmin) {
    throw ApiError.forbidden(MESSAGES.FORBIDDEN);
  }

  const allowedFields = ["title", "description", "status", "priority", "dueDate"];
  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) {
      task[field] = updates[field];
    }
  });

  await task.save();
  return task;
};

/**
 * Deletes a task. Regular users may only delete their own tasks;
 * admins may delete any task.
 */
const deleteTask = async (taskId, requester) => {
  const task = await Task.findById(taskId);

  if (!task) {
    throw ApiError.notFound(MESSAGES.TASK_NOT_FOUND);
  }

  const isOwner = task.user.toString() === requester._id.toString();
  const isAdmin = requester.role === ROLES.ADMIN;

  if (!isOwner && !isAdmin) {
    throw ApiError.forbidden(MESSAGES.FORBIDDEN);
  }

  await task.deleteOne();
  return task;
};

module.exports = { createTask, listTasks, getTaskById, updateTask, deleteTask };
