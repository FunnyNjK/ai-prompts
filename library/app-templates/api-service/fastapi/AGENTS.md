# AGENTS.md — FastAPI service

## Stack
Python 3.12+ · FastAPI · Pydantic v2 · uv · pytest.

## Commands
- Run: `uv run uvicorn app.main:app --reload`
- Test: `uv run pytest`
- Lint/typecheck: `uv run ruff check .` · `uv run mypy app`

## Conventions
- Thin routers (`app/api/`), fat services (`app/services/`); keep business logic out of HTTP handlers.
- A Pydantic model for every request and response; validate at the boundary.
- Inject dependencies with `Depends` (db session, settings, current user).
- Async end to end; async DB driver on hot paths.
- Config via `pydantic-settings` from env; secrets never in code.

## Do / avoid
- ✅ Return typed response models; raise `HTTPException` with clear detail.
- ✅ Parameterize all queries.
- ❌ Don't put DB queries in routers.
- ❌ Don't catch-and-swallow exceptions.

## Guardrails
- Match existing patterns; small verified steps; run `ruff` + `pytest` before done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.

(Baselines: `library/shared/standards/` — especially api- and security-standards. Review subagents/commands: `library/tools/`.)
