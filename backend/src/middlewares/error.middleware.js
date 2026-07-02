const ApiError = require("../utils/ApiError");
const logger = require("../utils/logger");

/**
 * Converts known error types (Mongoose, JWT, etc.) into ApiError instances
 * so downstream handling stays uniform.
 */
const normalizeError = (err) => {
  if (err instanceof ApiError) return err;

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((val) => ({
      field: val.path,
      message: val.message,
    }));
    return new ApiError(400, "Validation failed", errors);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    return new ApiError(409, `${field} already exists`, [
      { field, message: `${field} already exists` },
    ]);
  }

  // Mongoose invalid ObjectId
  if (err.name === "CastError") {
    return new ApiError(400, `Invalid ${err.path}: ${err.value}`);
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return new ApiError(401, "Invalid token. Please log in again");
  }
  if (err.name === "TokenExpiredError") {
    return new ApiError(401, "Session expired. Please log in again");
  }

  // Fallback: unknown error
  return new ApiError(err.statusCode || 500, err.message || "Internal server error");
};

/**
 * Global error handling middleware. Must be registered last, after all
 * routes and the 404 handler.
 */
const errorMiddleware = (err, req, res, next) => {
  const error = normalizeError(err);

  if (error.statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} - ${error.message}\n${err.stack}`);
  } else {
    logger.warn(`${req.method} ${req.originalUrl} - ${error.message}`);
  }

  const response = {
    success: false,
    message: error.message,
    errors: error.errors || [],
  };

  if (process.env.NODE_ENV === "development") {
    response.stack = err.stack;
  }

  res.status(error.statusCode || 500).json(response);
};

module.exports = errorMiddleware;
