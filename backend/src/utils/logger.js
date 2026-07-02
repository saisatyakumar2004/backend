/**
 * Lightweight reusable logger utility.
 * Morgan handles HTTP request/response logging (wired up in app.js);
 * this utility is used for application-level logs (startup, DB events,
 * unhandled errors, etc.) so log formatting stays consistent everywhere
 * else in the codebase.
 */

const LEVELS = {
  INFO: "INFO",
  WARN: "WARN",
  ERROR: "ERROR",
  DEBUG: "DEBUG",
};

const timestamp = () => new Date().toISOString();

const format = (level, message) => `[${timestamp()}] [${level}] ${message}`;

const logger = {
  info: (message) => console.log(format(LEVELS.INFO, message)),
  warn: (message) => console.warn(format(LEVELS.WARN, message)),
  error: (message) => console.error(format(LEVELS.ERROR, message)),
  debug: (message) => {
    if (process.env.NODE_ENV !== "production") {
      console.debug(format(LEVELS.DEBUG, message));
    }
  },
};

module.exports = logger;
