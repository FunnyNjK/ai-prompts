# FastAPI (API service)

A starter for an HTTP API on Python + FastAPI.

## Scaffold

```bash
uv init my-api && cd my-api
uv add fastapi uvicorn[standard] pydantic-settings
uv add --dev pytest httpx ruff mypy
```

## Recommended layout

```
app/
  main.py           # FastAPI app factory + router wiring
  api/              # routers grouped by resource
  models/           # Pydantic schemas (request/response)
  services/         # business logic, framework-agnostic
  db/               # data access, session management
  core/             # config, security, dependencies
tests/              # pytest; httpx AsyncClient for API tests
```

## Stack guidance

- **Routers thin, services fat**: keep HTTP concerns in `api/`, business logic in `services/`.
- **Pydantic models** for every request and response; validate at the boundary.
- **Dependency injection** via FastAPI `Depends` for db sessions, auth, settings.
- **Async** end to end; use an async DB driver if the DB is on the hot path.
- **Config** via `pydantic-settings` from env; never hardcode secrets.
- **Testing**: `pytest` + `httpx.AsyncClient`; test routers and services separately.
- **Commands**: `uv run uvicorn app.main:app --reload` · `uv run pytest` · `uv run ruff check` · `uv run mypy`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/).
