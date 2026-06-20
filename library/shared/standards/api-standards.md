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
