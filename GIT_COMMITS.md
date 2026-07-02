# Suggested Git Commit Sequence

A logical, incremental commit history for building this project from scratch:

1. **Initial project setup**
   `chore: initialize backend and frontend project structure`
   - Root README, .gitignore files, folder scaffolding for backend/ and frontend/

2. **Backend foundation**
   `chore(backend): add package.json, env config, and app/server entrypoints`
   - `package.json`, `.env.example`, `src/app.js`, `src/server.js`, `src/config/db.js`

3. **Core utilities and constants**
   `feat(backend): add ApiError, ApiResponse, asyncHandler, logger, constants`

4. **Database models**
   `feat(backend): add User and Task Mongoose models with indexes`

5. **Authentication module**
   `feat(backend): implement JWT auth (register, login, profile, logout)`
   - `auth.service.js`, `auth.controller.js`, `auth.routes.js`, `generateToken.js`

6. **Authorization middleware**
   `feat(backend): add authenticate and role-based authorize middleware`

7. **Task CRUD**
   `feat(backend): implement task CRUD with pagination, search, filter, sort`
   - `task.service.js`, `task.controller.js`, `task.routes.js`

8. **Admin endpoints**
   `feat(backend): add admin user management and cross-user task deletion`

9. **Validation layer**
   `feat(backend): add express-validator rules for auth and task inputs`

10. **Global error handling**
    `feat(backend): add global error middleware and 404 handler`

11. **Security hardening**
    `feat(backend): add helmet, cors, rate limiting, mongo-sanitize, xss-clean`

12. **Swagger documentation**
    `docs(backend): add Swagger/OpenAPI documentation for all endpoints`

13. **Postman collection**
    `docs(backend): add Postman collection for all API endpoints`

14. **Frontend foundation**
    `chore(frontend): scaffold Vite + React app with Tailwind CSS`

15. **Frontend API layer**
    `feat(frontend): add axios instance and auth/task service modules`

16. **Auth context and protected routes**
    `feat(frontend): add AuthContext, useAuth hook, and ProtectedRoute`

17. **Auth pages**
    `feat(frontend): add Login and Register pages`

18. **Task pages**
    `feat(frontend): add Dashboard, TaskList, CreateTask, EditTask pages`

19. **Layouts and shared components**
    `feat(frontend): add Navbar, TaskCard, Pagination, Loader, layouts`

20. **Frontend routing and polish**
    `feat(frontend): wire up App routing, 404 page, toast notifications`

21. **Documentation**
    `docs: add README with setup instructions and SCALABILITY.md`
