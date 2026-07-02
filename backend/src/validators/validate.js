const { validationResult } = require("express-validator");
const ApiError = require("../utils/ApiError");
const { MESSAGES } = require("../constants");

/**
 * Runs after express-validator's chain of checks. If any validation
 * rule failed, formats the errors consistently and forwards them as
 * an ApiError to the global error middleware.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) return next();

  const formattedErrors = errors.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  next(ApiError.badRequest(MESSAGES.VALIDATION_ERROR, formattedErrors));
};

module.exports = validate;
