/**
 * Centralized application constants.
 * Keeping enums and magic strings here avoids duplication and typos
 * across controllers, services, models and validators.
 */

const ROLES = Object.freeze({
  ADMIN: "admin",
  USER: "user",
});

const TASK_STATUS = Object.freeze({
  PENDING: "pending",
  IN_PROGRESS: "in-progress",
  COMPLETED: "completed",
});

const TASK_PRIORITY = Object.freeze({
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
});

const COOKIE_NAME = "token";

const MESSAGES = Object.freeze({
  REGISTER_SUCCESS: "User registered successfully",
  LOGIN_SUCCESS: "Login successful",
  LOGOUT_SUCCESS: "Logout successful",
  PROFILE_FETCHED: "Profile fetched successfully",
  INVALID_CREDENTIALS: "Invalid email or password",
  USER_EXISTS: "A user with this email already exists",
  USER_NOT_FOUND: "User not found",
  UNAUTHORIZED: "You are not authorized to perform this action",
  FORBIDDEN: "You do not have permission to access this resource",
  TASK_CREATED: "Task created successfully",
  TASK_UPDATED: "Task updated successfully",
  TASK_DELETED: "Task deleted successfully",
  TASK_FETCHED: "Task fetched successfully",
  TASKS_FETCHED: "Tasks fetched successfully",
  TASK_NOT_FOUND: "Task not found",
  VALIDATION_ERROR: "Validation failed",
  SERVER_ERROR: "Internal server error",
  ROUTE_NOT_FOUND: "Route not found",
});

module.exports = {
  ROLES,
  TASK_STATUS,
  TASK_PRIORITY,
  COOKIE_NAME,
  MESSAGES,
};
