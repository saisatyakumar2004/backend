const User = require("../models/User.model");
const ApiError = require("../utils/ApiError");
const { MESSAGES } = require("../constants");

/**
 * Returns all users in the system with basic pagination.
 * Restricted to admins at the route/controller level.
 */
const listUsers = async (queryParams) => {
  const page = Math.max(Number(queryParams.page) || 1, 1);
  const limit = Math.min(Math.max(Number(queryParams.limit) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find().sort("-createdAt").skip(skip).limit(limit),
    User.countDocuments(),
  ]);

  return {
    users,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const getUserById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound(MESSAGES.USER_NOT_FOUND);
  }
  return user;
};

module.exports = { listUsers, getUserById };
