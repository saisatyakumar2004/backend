const swaggerJSDoc = require("swagger-jsdoc");

const PORT = process.env.PORT || 5000;
const API_VERSION = process.env.API_VERSION || "v1";

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "Task Management API",
    version: "1.0.0",
    description:
      "Production-quality REST API for a full stack Task Management Application, " +
      "featuring JWT authentication, role-based authorization, and complete task CRUD.",
    contact: {
      name: "API Support",
    },
    license: {
      name: "MIT",
    },
  },
  servers: [
    {
      url: `http://localhost:${PORT}/api/${API_VERSION}`,
      description: "Local development server",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "token",
      },
    },
  },
};

const options = {
  swaggerDefinition,
  apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
