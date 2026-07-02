/**
 * Wraps an async Express route handler and forwards any rejected
 * promise / thrown error to the `next` function so the global error
 * middleware can handle it. Removes the need for try/catch in every
 * controller.
 *
 * @param {Function} requestHandler
 * @returns {Function}
 */
const asyncHandler = (requestHandler) => (req, res, next) => {
  Promise.resolve(requestHandler(req, res, next)).catch(next);
};

module.exports = asyncHandler;
