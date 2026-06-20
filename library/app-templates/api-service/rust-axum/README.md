# Rust + Axum (API service)

A starter for an HTTP API in Rust on Axum + Tokio.

## Scaffold

```bash
cargo new my-api && cd my-api
cargo add axum tokio --features tokio/full
cargo add serde --features derive
cargo add serde_json tower tower-http tracing tracing-subscriber
cargo add sqlx --features runtime-tokio-rustls,postgres   # if using a DB
```

## Recommended layout

```
src/
  main.rs             # bootstrap: config, router, tracing, serve
  routes/             # thin handlers grouped by resource
  domain/             # business logic, framework-agnostic
  models/             # serde request/response types
  db/                 # sqlx queries, pool, migrations
  state.rs            # shared AppState (pool, config) for handlers
  error.rs            # AppError + IntoResponse impl (uniform errors)
tests/                # integration tests against the router
```

## Stack guidance

- **Handlers thin, domain fat**: handlers extract/validate/respond, `domain/` holds logic.
- **`serde` types** for every request and response; derive `Deserialize`/`Serialize`, validate at the boundary.
- **Extractors** (`State`, `Json`, `Path`, `Query`) for inputs; share deps via `AppState`.
- **One error type**: an `AppError` enum implementing `IntoResponse` for a uniform JSON error shape.
- **Async** on Tokio; use `sqlx` async queries — compile-time-checked with `query!` macros.
- **Config** from env (`std::env` / `envy`); never hardcode secrets.
- **Observability**: `tracing` + `tower-http::trace` for structured request logs.
- **Testing**: integration tests calling the router via `tower::ServiceExt::oneshot` or `axum-test`.
- **Commands**: `cargo run` · `cargo test` · `cargo clippy -- -D warnings` · `cargo fmt`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/).
