# AGENTS.md — Rust + Axum service

## Stack
Rust (stable) · Axum · Tokio · serde · sqlx · built-in `cargo test`.

## Commands
- Run: `cargo run`
- Test: `cargo test`
- Lint/format: `cargo clippy -- -D warnings` · `cargo fmt`

## Conventions
- Thin handlers (`routes/`), fat domain (`domain/`); keep business logic out of HTTP handlers.
- A `serde` type for every request and response; validate at the boundary.
- Use extractors (`State`, `Json`, `Path`, `Query`); share deps through `AppState`.
- One `AppError` enum implementing `IntoResponse` for a uniform JSON error body.
- Async on Tokio; prefer `sqlx` compile-time-checked queries.
- Config from env; secrets never in code. Structured logs via `tracing`.

## Do / avoid
- ✅ Return `Result<T, AppError>` from handlers; map errors to correct status codes centrally.
- ✅ Use parameterized `sqlx` queries; authenticate then authorize, deny by default.
- ✅ Integration-test the router (`oneshot` / `axum-test`).
- ❌ Don't `.unwrap()`/`.expect()` on fallible request-path operations.
- ❌ Don't log secrets/PII or leak internal error details to clients.

## Guardrails
- Match existing patterns; small verified steps; run `cargo clippy` + `cargo test` before done.
- Don't add crates without flagging them. Don't commit/push unless asked.

(Baselines: `library/shared/standards/` — especially api- and security-standards. Review subagents/commands: `library/tools/`.)
