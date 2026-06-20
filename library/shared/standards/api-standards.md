# API Standards

- **Consistent resource naming.** Plural nouns for collections; predictable, hierarchical paths.
- **Correct HTTP semantics.** Right methods and status codes; GET is safe and idempotent.
- **Versioned.** Version from day one (`/v1`); never break a published contract silently.
- **Validate all input** at the boundary; reject with clear, structured errors.
- **Uniform error shape.** A consistent JSON error body with a code, message, and (where safe) details.
- **Pagination, filtering, sorting** are explicit and documented for collections.
- **Idempotency** for unsafe operations that may be retried (idempotency keys for POST where needed).
- **Document the contract** (OpenAPI/schema) and keep it in sync with the implementation.
- **Auth and rate limiting** are part of the contract, not an afterthought (see [security-standards](security-standards.md)).

## Error envelope

One shape for every error. Stable machine-readable `code`, human `message`, optional field-level `details`; never leak stack traces or internals (see [error-handling-standards](error-handling-standards.md)).

```json
{
  "error": {
    "code": "validation_error",
    "message": "amount must be greater than 0",
    "details": [{ "field": "amount", "issue": "min" }],
    "requestId": "req_01H..."
  }
}
```

## Status-code cheat table

| Code | Use for |
|---|---|
| 200 / 201 / 204 | OK / created / success with no body |
| 400 | Malformed or invalid input |
| 401 / 403 | Not authenticated / authenticated but not allowed |
| 404 | Resource not found |
| 409 | Conflict (duplicate, version mismatch) |
| 422 | Well-formed but semantically invalid |
| 429 | Rate limit exceeded |
| 500 / 503 | Unexpected server error / temporarily unavailable |

## Pagination

Prefer cursor-based for large or live datasets; return the next cursor, not a total.

```http
GET /v1/orders?limit=50&cursor=eyJpZCI6MTAwfQ
```
```json
{ "data": [ /* ... */ ], "nextCursor": "eyJpZCI6MTUwfQ", "hasMore": true }
```
