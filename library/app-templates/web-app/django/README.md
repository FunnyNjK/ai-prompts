# Django (server-rendered web app)

A starter for a server-rendered web app on Django + templates.

## Scaffold

```bash
python -m venv .venv && . .venv/Scripts/activate   # PowerShell: .venv\Scripts\Activate.ps1
pip install django
django-admin startproject config .
python manage.py startapp web
```

## Recommended layout

```
config/             # project: settings/, urls.py, wsgi/asgi
web/                # an app: keep apps small and focused
  models.py         # data models
  views.py          # view functions / class-based views
  urls.py           # app-level URL routing
  forms.py          # form + validation logic
  templates/web/    # app-namespaced templates
  tests/            # pytest-django tests
templates/          # project-wide base templates
static/             # CSS, JS, images (collected for prod)
manage.py
requirements.txt    # or pyproject.toml
```

## Stack guidance

- **Apps are small and focused**; split a growing app rather than letting one sprawl.
- **Settings per environment**: a `settings/` package (`base`, `dev`, `prod`); read secrets from env vars, never hard-code.
- **Models own the data rules**; use migrations for every schema change (`makemigrations` + `migrate`).
- **Forms/serializers validate at the boundary**; never trust request data directly.
- **Templates** stay logic-light; push logic into views/models. Namespace templates under `templates/<app>/`.
- **ORM discipline**: avoid N+1 with `select_related`/`prefetch_related`; index hot query paths.
- **Use the ORM and template auto-escaping** — they parameterize queries and encode output for you.
- **Testing**: pytest-django; factory-based fixtures; test views, forms, and model methods.
- **Commands**: `python manage.py runserver` · `migrate` · `test` · `collectstatic`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/). For Claude, copy it as `CLAUDE.md`; for Gemini, `GEMINI.md`.
