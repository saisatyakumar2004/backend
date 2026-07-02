# Scalability Roadmap

This document explains how the Task Management Application would evolve to handle significantly higher load, larger datasets, and a growing engineering team. It is written as design guidance rather than implemented code, since the current project targets local development.

---

## 1. Horizontal Scaling

The API is already stateless with respect to application memory — authentication relies on JWTs rather than server-side sessions, so any instance can handle any request. This makes horizontal scaling straightforward:

- Run multiple instances of the Node.js process (e.g. via PM2 cluster mode, or multiple containers/VMs behind a load balancer).
- Because JWTs are verified statelessly and Mongo is the single source of truth, no sticky sessions are required.
- Auto-scaling groups (AWS ASG, GCP Managed Instance Groups, or Kubernetes HPA) can scale instance count based on CPU/memory or request latency.

## 2. Redis Caching

Hot, read-heavy data is a good caching candidate:

- Cache `GET /tasks` results per user/query-signature with a short TTL (e.g. 30–60s), invalidated on writes to that user's tasks.
- Cache user profile lookups (`GET /auth/profile`) since they change infrequently.
- Use Redis for rate limiting instead of in-memory counters (`express-rate-limit` supports a Redis store), which is required once running multiple instances — in-memory rate limiting doesn't share state across processes.
- Redis can also back a session/blocklist for JWT revocation (e.g. storing invalidated token ids until expiry) if immediate logout invalidation becomes a requirement.

## 3. CDN

The current frontend is a Vite-built SPA (static JS/CSS/HTML after build). In production:

- Serve the built frontend assets from a CDN (CloudFront, Cloudflare, Fastly) rather than the Node process.
- Set long cache lifetimes on hashed static assets (Vite outputs content-hashed filenames by default) and short/no-cache on `index.html`.
- This removes static asset serving load entirely from the API tier and reduces latency for globally distributed users.

## 4. Load Balancer

Once running multiple API instances:

- Place a load balancer (AWS ALB, Nginx, HAProxy, or a cloud LB) in front of the Node instances.
- Terminate TLS at the load balancer.
- Use health checks against the existing `/health` endpoint to automatically remove unhealthy instances from rotation.
- Enable connection draining so in-flight requests complete during deploys/scale-down events.

## 5. Database Indexing

The schema already includes indexes tailored to the app's query patterns:

- `User.email` — unique index for fast login lookups and to enforce uniqueness at the DB level.
- `Task: { user, status, priority }` compound index — supports the common "list my tasks filtered by status/priority" query.
- `Task: { user, createdAt }` — supports default sort-by-recency scoped to a user.
- `Task: { title, description }` text index — supports the `search` query parameter.

As the dataset grows, this would be extended with:
- Covering indexes for the most frequent read patterns (avoiding a document fetch entirely for list views).
- Periodic use of `explain()` on production query patterns to catch collection scans.
- Consideration of a dedicated search engine (Elasticsearch/Atlas Search) if free-text search needs grow beyond simple MongoDB text indexes (fuzzy matching, ranking, faceted search).

## 6. Queue Systems

Not every operation needs to happen synchronously within the request/response cycle. As features grow, a message queue (RabbitMQ, AWS SQS, or Redis-backed BullMQ) would decouple slow or bursty work from the API:

- Sending emails (welcome emails, password reset, task due-date reminders).
- Bulk operations (e.g. importing many tasks at once).
- Any third-party API calls that shouldn't block the request thread.

## 7. Background Jobs

Related to queues, but specifically scheduled/recurring work:

- A due-date reminder job that scans for tasks due soon and triggers notifications.
- Periodic cleanup of soft-deleted records.
- Nightly aggregation jobs for analytics/reporting dashboards.
- Tools: `node-cron` for simple scheduling, or a proper job scheduler (BullMQ repeatable jobs, AWS EventBridge + Lambda) at larger scale.

## 8. Microservices Migration

The current service-layer separation (controllers → services → models) is intentionally designed to make a future microservices split easier, since business logic is already isolated from HTTP concerns. A plausible decomposition:

- **Auth Service** — user registration, login, JWT issuance, profile management.
- **Task Service** — task CRUD, search, filtering.
- **Notification Service** — emails, reminders, push notifications (consuming from the queue described above).

Each service would own its own data store (or a clearly bounded collection within a shared cluster initially), communicate via well-defined REST/gRPC APIs or asynchronous events, and be deployed/scaled independently. This is a "migrate when you feel the pain" step — a well-structured monolith like this one should comfortably serve a large user base before this split becomes necessary.

## 9. Monitoring and Logging

Current logging (Morgan + the reusable logger utility) is suitable for local development and small deployments. At production scale:

- **Centralized logging**: ship logs to a system like ELK/OpenSearch, Datadog, or CloudWatch Logs rather than stdout only, enabling searchable, correlated logs across many instances.
- **Structured logging**: move from plain strings to structured JSON logs (request id, user id, latency, status code) to make querying and alerting practical.
- **Metrics**: expose Prometheus-style metrics (request rate, error rate, latency percentiles, DB connection pool usage) and visualize with Grafana.
- **Tracing**: adopt OpenTelemetry for distributed tracing once multiple services exist, so a single request can be followed across service boundaries.
- **Alerting**: set up alerts on error rate spikes, latency SLO breaches, and MongoDB connection/replication issues.
- **Uptime/health checks**: the existing `/health` endpoint is a starting point; expand it to check DB connectivity and any critical downstream dependencies.
