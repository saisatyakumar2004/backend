const ApiError = require("../utils/ApiError");
const { MESSAGES } = require("../constants");

/**
 * Catches any request that didn't match a defined route and forwards
 * a 404 ApiError to the global error middleware.
 */
const notFound = (req, res, next) => {
  next(ApiError.notFound(`${MESSAGES.ROUTE_NOT_FOUND} - ${req.originalUrl}`));
};

module.exports = notFound;
