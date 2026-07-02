# Task Management Application

A production-quality full stack Task Management Application with a Node.js/Express/MongoDB backend and a React (Vite) frontend. The backend is the primary focus: JWT authentication, role-based authorization, complete task CRUD with pagination/search/filtering/sorting, centralized error handling, request validation, security hardening, and full Swagger API documentation.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Backend](#running-the-backend)
- [Running the Frontend](#running-the-frontend)
- [MongoDB Atlas Setup](#mongodb-atlas-setup)
- [Switching to Local MongoDB](#switching-to-local-mongodb)
- [API Endpoints](#api-endpoints)
- [Swagger Documentation](#swagger-documentation)
- [Postman Collection](#postman-collection)
- [Future Improvements](#future-improvements)

---

## Project Overview

This application lets authenticated users create, read, update, and delete their own tasks, while admins can view all users and manage every task in the system. It is built the way a real production API would be structured: thin controllers, a service layer for business logic, centralized validation, and consistent success/error response shapes.

## Features

**Backend**
- JWT authentication with HttpOnly cookies (and a Bearer token returned for API/frontend testing)
- Role-based authorization (`admin`, `user`) via reusable middleware
- Full task CRUD scoped to the owning user, with admin override
- Pagination, search (MongoDB text index), filtering, and sorting on the task list endpoint
- Centralized validation via `express-validator`
- Global error handling with a custom `ApiError` class and consistent JSON response shape
- Security hardening: Helmet, CORS, rate limiting, Mongo sanitization, XSS protection
- Swagger/OpenAPI documentation at `/api-docs`
- Request logging via Morgan + a reusable logger utility

**Frontend**
- React 18 + Vite
- Auth flows (login/register/logout) backed by Context API
- Protected routes that redirect unauthenticated users
- Task list with search, filters, sorting, and pagination
- Toast notifications for all success/error states
- Responsive Tailwind CSS UI

## Architecture

```
Client (React) --> Express REST API (/api/v1) --> Mongoose --> MongoDB Atlas
                         |
                         +-- Middlewares (auth, validation, rate limiting, security)
                         +-- Controllers (thin, HTTP-only concerns)
                         +-- Services (business logic)
                         +-- Models (Mongoose schemas)
```

Controllers never talk to Mongoose directly — they call into the service layer, which owns all business logic (ownership checks, filtering, pagination math, etc.). This keeps controllers thin and testable, and keeps business rules in one place.

## Folder Structure

```
task-manager/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection, Swagger config
│   │   ├── constants/       # Roles, enums, message strings
│   │   ├── controllers/     # Thin HTTP handlers
│   │   ├── middlewares/     # auth, error handling, rate limiting, 404
│   │   ├── models/          # Mongoose schemas (User, Task)
│   │   ├── routes/          # Express routers + Swagger jsdoc annotations
│   │   ├── services/        # Business logic
│   │   ├── validators/      # express-validator rule sets
│   │   ├── utils/           # ApiError, ApiResponse, asyncHandler, logger, token helper
│   │   ├── app.js           # Express app assembly
│   │   └── server.js        # Entry point, DB connect, graceful shutdown
│   ├── postman_collection.json
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/           # Login, Register, Dashboard, TaskList, CreateTask, EditTask, Profile, NotFound
│   │   ├── components/      # Navbar, TaskCard, Pagination, Loader, ProtectedRoute
│   │   ├── layouts/         # MainLayout, AuthLayout
│   │   ├── context/         # AuthContext
│   │   ├── services/        # axios instance + API service modules
│   │   ├── hooks/           # useAuth
│   │   └── App.jsx
│   ├── package.json
│   └── .env.example
├── README.md
└── SCALABILITY.md
```

## Installation

Prerequisites: **Node.js 18+ (LTS)** and a **MongoDB Atlas** account (or local MongoDB — see below). Docker is intentionally not used.

```bash
git clone <your-repo-url>
cd task-manager
```

## Environment Variables

**Backend** — copy `backend/.env.example` to `backend/.env` and fill in your values:

| Variable | Description |
|---|---|
| `NODE_ENV` | `development` or `production` |
| `PORT` | Port the API listens on (default `5000`) |
| `API_VERSION` | API version prefix (default `v1`) |
| `MONGO_URI` | MongoDB Atlas (or local) connection string |
| `JWT_SECRET` | Long random secret used to sign JWTs |
| `JWT_EXPIRES_IN` | JWT expiry (default `7d`) |
| `JWT_COOKIE_EXPIRES_IN` | Cookie expiry in days (default `7`) |
| `CLIENT_URL` | Frontend origin, used for CORS (default `http://localhost:5173`) |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in ms |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window per IP |

**Frontend** — copy `frontend/.env.example` to `frontend/.env`:

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Base URL of the backend API (default `http://localhost:5000/api/v1`) |

## Running the Backend

```bash
cd backend
npm install
cp .env.example .env   # then edit .env with your MongoDB URI and JWT secret
npm run dev             # nodemon, auto-restarts on changes
```

The API will be available at `http://localhost:5000`, with docs at `http://localhost:5000/api-docs` and a health check at `http://localhost:5000/health`.

## Running the Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app will be available at `http://localhost:5173`.

## MongoDB Atlas Setup

1. Create a free account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Create a new **Cluster** (the free M0 tier is sufficient).
3. Under **Database Access**, create a database user with a username and password.
4. Under **Network Access**, add your current IP address (or `0.0.0.0/0` for local development only).
5. Click **Connect** → **Drivers**, copy the connection string, and paste it into `MONGO_URI` in `backend/.env`, replacing `<username>`, `<password>`, and the database name (e.g. `task-manager`).

Example:
```
MONGO_URI=mongodb+srv://myuser:mypassword@cluster0.abcde.mongodb.net/task-manager?retryWrites=true&w=majority
```

## Switching to Local MongoDB

If you'd rather run MongoDB locally instead of Atlas:

1. Install MongoDB Community Server for your OS from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community).
2. Start the local MongoDB service (e.g. `mongod` or via your OS service manager).
3. Update `MONGO_URI` in `backend/.env` to point at your local instance:
   ```
   MONGO_URI=mongodb://127.0.0.1:27017/task-manager
   ```
4. Restart the backend (`npm run dev`). No other code changes are required — Mongoose works identically against Atlas or a local instance.

## API Endpoints

All endpoints are prefixed with `/api/v1`.

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a new user |
| POST | `/auth/login` | Public | Login and receive a JWT |
| GET | `/auth/profile` | Private | Get the authenticated user's profile |
| POST | `/auth/logout` | Private | Clear the auth cookie |

### Tasks
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/tasks` | Private | Create a task |
| GET | `/tasks` | Private | List tasks (pagination, search, filter, sort) |
| GET | `/tasks/:id` | Private (owner/admin) | Get a single task |
| PUT | `/tasks/:id` | Private (owner/admin) | Update a task |
| DELETE | `/tasks/:id` | Private (owner/admin) | Delete a task |

Query params supported on `GET /tasks`: `page`, `limit`, `status`, `priority`, `search`, `sort`.

### Admin
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/users` | Admin only | List all users |
| GET | `/users/:id` | Admin only | Get a single user |
| DELETE | `/users/tasks/:id` | Admin only | Delete any user's task |

### Response Shape

Success:
```json
{ "success": true, "message": "...", "data": {} }
```

Failure:
```json
{ "success": false, "message": "...", "errors": [] }
```

## Swagger Documentation

Once the backend is running, visit:

```
http://localhost:5000/api-docs
```

Every endpoint is documented with request bodies, query parameters, and response codes. Use the "Authorize" button with a Bearer token (returned from `/auth/login` or `/auth/register`) to test protected routes directly from the UI.

## Postman Collection

Import `backend/postman_collection.json` into Postman. It includes requests for register, login, profile, logout, full task CRUD, and admin endpoints. The **Login** request automatically saves the returned JWT into a collection variable (`token`) that subsequent requests reuse via `Authorization: Bearer {{token}}`.

## Future Improvements

See [SCALABILITY.md](./SCALABILITY.md) for a detailed discussion of how this system would evolve for production scale: horizontal scaling, Redis caching, CDN usage, load balancing, further indexing strategy, queues/background jobs, a path to microservices, and monitoring/observability.

Additional near-term improvements:
- Automated test suite (unit tests for services, integration tests for routes)
- Refresh token rotation for longer-lived sessions
- Email verification and password reset flows
- File attachments on tasks (with S3-compatible storage)
- Soft deletes / audit trail for tasks
