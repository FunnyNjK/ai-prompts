# FastAPI (API service)

A real, droppable starter for an HTTP API on Python + FastAPI — valid config plus a
working minimal example you can run and test immediately.

## What ships

```
pyproject.toml          # deps pinned + [tool.ruff] [tool.mypy] [tool.pytest.ini_options]
.gitignore              # Python (.venv, __pycache__, .env, caches)
.env.example            # copy to .env; loaded by app/core/config.py
Dockerfile              # python:3.12-slim + uv + uvicorn
.github/workflows/ci.yml  # ruff → mypy → pytest
example/                # the runnable example app (this IS the app/ package layout)
  app/
    main.py             # FastAPI app factory + router wiring + /health
    core/config.py      # Settings (pydantic-settings BaseSettings)
    api/greetings.py    # one router: POST /greetings
    models/greeting.py  # GreetingRequest + GreetingResponse (Pydantic)
    services/greeting.py  # business logic, framework-agnostic
  tests/
    test_greetings.py       # httpx.AsyncClient + ASGITransport
    test_greeting_service.py # service unit tests
```

## Scaffold

```bash
uv init my-api && cd my-api
uv add fastapi uvicorn[standard] pydantic-settings
uv add --dev pytest pytest-asyncio httpx ruff mypy
```

> Note: `uv init` generates a trivial `hello.py`. Delete it — the real package layout
> is the `app/` tree shown under `example/` here. Copy `example/app/` and `example/tests/`
> into your project root (so they become `app/` and `tests/`), then run the commands below.

## Recommended layout

```
app/
  main.py           # FastAPI app factory + router wiring
  api/              # routers grouped by resource
  models/           # Pydantic schemas (request/response)
  services/         # business logic, framework-agnostic
  db/               # data access, session management (add when needed)
  core/             # config, security, dependencies
tests/              # pytest; httpx AsyncClient for API tests
```

## Run the example

```bash
uv sync --dev
uv run uvicorn app.main:app --reload   # from inside example/, or add example/ to PYTHONPATH
uv run pytest
uv run ruff check . && uv run mypy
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
