# Rust + Axum (API service)

A starter for an HTTP API in Rust on Axum + Tokio. Ships a **runnable minimal
example** under [`example/`](example/) — real config plus a small idiomatic
service you can `cargo run` and `cargo test` immediately.

## What ships

```
example/
  Cargo.toml                  # pinned deps (axum, tokio, serde, sqlx, …)
  rustfmt.toml                # stable formatting config
  .gitignore                  # /target, .env
  .env.example                # DATABASE_URL, RUST_LOG, BIND_ADDR
  Dockerfile                  # multi-stage, cached deps, distroless runtime
  .github/workflows/ci.yml    # fmt --check → clippy -D warnings → test
  src/
    main.rs                   # bootstrap: tracing, router, serve
    lib.rs                    # library target (so tests import the router)
    state.rs                  # AppState shared with handlers
    error.rs                  # AppError enum + IntoResponse (uniform JSON errors)
    routes/
      mod.rs                  # router() wiring + /health
      widgets.rs              # handlers + serde request/response types
  tests/
    widgets.rs                # integration tests via tower oneshot
```

## Scaffold (from scratch)

```bash
cargo new my-api && cd my-api
cargo add axum tokio --features tokio/full
cargo add serde --features derive
cargo add serde_json tower-http --features tower-http/trace
cargo add tracing tracing-subscriber --features tracing-subscriber/env-filter
cargo add thiserror
cargo add sqlx --features runtime-tokio-rustls,postgres,macros   # if using a DB
cargo add --dev tower --features util
cargo add --dev http-body-util
```

Or just copy [`example/`](example/) and run it.

## Cargo.toml

Known-good pinned versions (full file in [`example/Cargo.toml`](example/Cargo.toml)):

```toml
[dependencies]
axum = "0.7"
tokio = { version = "1.40", features = ["full"] }
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"
sqlx = { version = "0.8", features = ["runtime-tokio-rustls", "postgres", "macros"] }
tower-http = { version = "0.6", features = ["trace"] }
tracing = "0.1"
tracing-subscriber = { version = "0.3", features = ["env-filter"] }
thiserror = "1.0"

[dev-dependencies]
tower = { version = "0.5", features = ["util"] }   # ServiceExt::oneshot in tests
http-body-util = "0.1"
```

## Recommended layout

```
src/
  main.rs             # bootstrap: config, router, tracing, serve
  lib.rs              # library target so integration tests can import the router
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

## Commands

```bash
cargo run                      # start the server (binds 0.0.0.0:3000)
cargo test                     # unit + integration tests
cargo fmt                      # format; cargo fmt --check in CI
cargo clippy -- -D warnings    # lint; warnings are errors
```

## sqlx offline (CI without a database)

`sqlx`'s `query!` macros normally check SQL against a live database at compile
time. To build in CI and Docker without one, generate offline query metadata
and commit it:

```bash
cargo sqlx prepare            # writes .sqlx/ (commit this directory)
```

Then set `SQLX_OFFLINE=true` (the CI workflow and Dockerfile already do) so the
build uses the checked-in `.sqlx/` metadata instead of connecting. Re-run
`cargo sqlx prepare` whenever you change a query. Requires the CLI:
`cargo install sqlx-cli`.

## Docker

```bash
docker build -t my-api .      # multi-stage build → distroless runtime image
docker run -p 3000:3000 my-api
```

The [`Dockerfile`](example/Dockerfile) caches dependency compilation in a
separate layer and ships a `gcr.io/distroless/cc-debian12` final image (no
shell, runs as `nonroot`).

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/).
