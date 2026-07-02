const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");
const swaggerUi = require("swagger-ui-express");

const routes = require("./routes");
const swaggerSpec = require("./config/swagger");
const errorMiddleware = require("./middlewares/error.middleware");
const notFound = require("./middlewares/notFound.middleware");
const { apiLimiter } = require("./middlewares/rateLimiter.middleware");
const logger = require("./utils/logger");

const app = express();

const API_VERSION = process.env.API_VERSION || "v1";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// ------------------------------------------------------------------
// Security middleware
// ------------------------------------------------------------------
app.use(helmet());
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(mongoSanitize());
app.use(xss());

// ------------------------------------------------------------------
// Body parsing & cookies
// ------------------------------------------------------------------
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

// ------------------------------------------------------------------
// Logging
// ------------------------------------------------------------------
const morganFormat = process.env.NODE_ENV === "production" ? "combined" : "dev";
app.use(
  morgan(morganFormat, {
    stream: { write: (message) => logger.info(message.trim()) },
  })
);

// ------------------------------------------------------------------
// Rate limiting (applied to all API routes)
// ------------------------------------------------------------------
app.use(`/api/${API_VERSION}`, apiLimiter);

// ------------------------------------------------------------------
// Health check
// ------------------------------------------------------------------
app.get("/health", (req, res) => {
  res.status(200).json({ success: true, message: "Server is healthy", data: {} });
});

// ------------------------------------------------------------------
// API Documentation (Swagger)
// ------------------------------------------------------------------
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ------------------------------------------------------------------
// API routes
// ------------------------------------------------------------------
app.use(`/api/${API_VERSION}`, routes);

// ------------------------------------------------------------------
// 404 + Global error handling (must be registered last)
// ------------------------------------------------------------------
app.use(notFound);
app.use(errorMiddleware);

module.exports = app;
