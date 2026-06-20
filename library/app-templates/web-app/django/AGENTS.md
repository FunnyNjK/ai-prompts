# AGENTS.md — Django web app

## Stack
Django · Python 3.11+ · server-rendered templates · pytest-django · factory-boy · ruff/black · pip/venv.
Config and a runnable minimal example ship in this template (`pyproject.toml`, `example/`).

## Commands
- Venv: POSIX `python -m venv .venv && source .venv/bin/activate` · Windows PowerShell `python -m venv .venv; .venv\Scripts\Activate.ps1`
- Install: `pip install -e ".[dev]"`
- Dev: `python manage.py runserver`
- Migrations: `python manage.py makemigrations` · `python manage.py migrate`
- Test: `pytest` (settings via `DJANGO_SETTINGS_MODULE` in `pyproject.toml`)
- Lint/format: `ruff check .` · `black .`
- Static: `python manage.py collectstatic`

## Scaffolding note
`django-admin startproject` writes a single `config/settings.py`; `startapp` writes a single `web/tests.py`. This template recommends a `config/settings/` package (`base`/`dev`/`prod`) and a `web/tests/` package instead. After scaffolding, delete those single files and adopt the packages shown in `example/`.

## Conventions
- Keep apps small and focused; one concern per app.
- Environment-specific settings in a `settings/` package; read secrets from env vars, never commit them.
- Every schema change goes through a migration; review the generated migration before committing.
- Validate request data with forms/serializers at the boundary; never trust raw input.
- Keep templates logic-light; push logic into views and model methods. Namespace templates under `templates/<app>/`.
- Avoid N+1 queries with `select_related`/`prefetch_related`; index hot paths.

## Do / avoid
- ✅ Use the ORM (parameterized queries) and template auto-escaping for safe SQL/HTML.
- ✅ Authenticate then authorize protected views; deny by default.
- ❌ Don't build SQL or HTML by hand-concatenating user input.
- ❌ Don't log credentials, tokens, or PII. Don't disable CSRF protection.

## Guardrails
- Match existing patterns; small verified steps; run `ruff check . && pytest` before done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.

(Engineering baselines: follow your team's coding, testing, security, and API standards.)
