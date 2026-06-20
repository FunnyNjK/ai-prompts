<!-- JetBrains AI Assistant rule. Register in Settings | Tools | AI Assistant | Rules: add this file and set Rule type = By file patterns, with patterns covering your server code, e.g. `**/{server,api,backend,services}/**/*.ts, **/*.go, **/*.py, **/*.rs, **/*.rb, **/*.java, **/*.cs`. -->

# Backend rules

Apply when generating or editing server-side code, APIs, and data access.

## Coding

- Match the surrounding code — naming, structure, and idioms should look like the file you're editing.
- Small, single-purpose units; clear module boundaries over cleverness.
- Handle errors explicitly. No silent catches; fail loud and early with actionable messages and the right status codes — don't leak internals.
- No dead code or commented-out blocks. Comments explain *why*, not *what*.
- Dependencies are a cost — don't add one without justification; prefer the standard library.

## Security

- Never commit secrets. Use env vars / a secret manager; keep `.env` out of git.
- Validate and encode at boundaries. Treat all external input as hostile; parameterize queries; encode output.
- Authenticate, then authorize every protected operation; deny by default and fail closed.
- Least privilege for tokens, service accounts, DB users, and cloud roles.
- Don't log credentials, PII, or tokens. Use vetted crypto and platform CSPRNGs — no homegrown crypto.
- Rate-limit and throttle auth and expensive endpoints.

## API

- Consistent resource naming (plural nouns for collections); predictable, hierarchical paths.
- Correct HTTP methods and status codes; GET stays safe and idempotent.
- Version from day one (`/v1`); never break a published contract silently.
- Validate all input at the boundary; reject with a uniform, structured JSON error (code, message, safe details).
- Pagination, filtering, and sorting are explicit and documented for collections.
- Idempotency keys for unsafe operations that may be retried.
- Keep the contract (OpenAPI/schema) in sync with the implementation.
