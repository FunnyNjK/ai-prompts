---
type: agent_requested
description: "Apply when working on server-side code — APIs, services, data access, controllers, or backend languages (Go, Python, Rust, C#)."
---

# Backend conventions

- **APIs are contracts.** Consistent naming, explicit request/response shapes, versioned changes; don't break consumers without a deprecation path.
- **Validate input at the boundary.** Never trust client data; sanitize and bound it before use.
- **Security first.** Guard against injection, broken auth/authz, and secret exposure; parameterize queries and check authorization on every protected operation.
- **Handle errors explicitly** with actionable messages and the right status codes; don't leak internals.
- **Watch the hot paths.** No N+1 queries, needless allocations, or blocking I/O where it counts.
- **Make it observable.** Structured logs, metrics, and traces on meaningful operations; include correlation IDs and avoid logging secrets or PII.
- **Migrations are reversible by default.** Surface irreversible/data-destructive steps before running them.
