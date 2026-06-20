---
name: "Backend conventions"
globs: "{**/api/**,**/server/**,**/*.controller.*,**/*.service.*,**/*.go,**/*.py,**/*.rs,**/*.cs}"
alwaysApply: false
---

# Backend conventions

- **APIs are contracts.** Consistent naming, explicit request/response shapes, versioned changes.
- **Validate input at the boundary.** Never trust client data; sanitize and bound it before use.
- **Security first.** Guard against injection, broken auth/authz, and secret exposure.
- **Handle errors explicitly** with actionable messages and the right status codes; don't leak internals.
- **Watch the hot paths.** No N+1 queries, needless allocations, or blocking I/O where it counts.
- **Make it observable.** Structured logs, metrics, and traces on meaningful operations.
- **Migrations are reversible by default.** Surface irreversible/data-destructive steps before running them.
