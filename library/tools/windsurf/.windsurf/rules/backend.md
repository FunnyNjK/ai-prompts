---
trigger: glob
description: "Server-side conventions — APIs, services, data access"
globs: "**/{api,server}/**,**/*.{controller,service}.*,**/*.{go,py,rs,cs}"
---

# Backend conventions

- **APIs are contracts.** Consistent resource naming, correct HTTP semantics, versioned from day one; never break a published contract silently.
- **Validate input at the boundary.** Treat all external input as hostile; parameterize queries, bound and sanitize before use, reject with a uniform error shape.
- **Authenticate, then authorize** every protected operation; deny by default and fail closed.
- **Least privilege** for tokens, service accounts, and DB users. Never commit secrets; don't log credentials, PII, or tokens.
- **Handle errors explicitly** with actionable messages and the right status codes; don't leak internals.
- **Watch the hot paths.** No N+1 queries, needless allocations, or blocking I/O where it counts. Rate-limit auth and expensive endpoints.
- **Migrations are reversible by default.** Surface irreversible/data-destructive steps before running them.

These cover the coding, API, and security baselines for server-side work.
