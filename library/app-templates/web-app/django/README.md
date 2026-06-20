# Django (server-rendered web app)

A starter for a server-rendered web app on Django + templates. This is a real
drop-in: it ships working config (`pyproject.toml`, `.gitignore`, CI, Dockerfile)
plus a minimal runnable example under [`example/`](example/).

## What ships

```
pyproject.toml          # deps + [tool.ruff] [tool.black] [tool.pytest.ini_options]
.gitignore              # Python/Django (db.sqlite3, __pycache__, .env, staticfiles/)
.env.example            # env vars the settings read (copy to .env)
Dockerfile              # gunicorn + WhiteNoise, non-root, collectstatic
.github/workflows/ci.yml  # ruff → migrations check → pytest
AGENTS.md               # AI agent guidance
example/                # a minimal, runnable project (see example/README.md)
  config/settings/{base,dev,prod}.py   # split settings reading os.environ
  config/{urls,wsgi,asgi}.py · manage.py · conftest.py
  web/{models,views,forms,urls,admin,apps,factories}.py
  web/migrations/0001_initial.py
  web/templates/web/*.html · templates/base.html
  web/tests/test_{models,forms,views}.py   # factory-boy fixtures
```

## Scaffold

```bash
# POSIX (bash/zsh)
python -m venv .venv && source .venv/bin/activate

# Windows PowerShell
python -m venv .venv; .venv\Scripts\Activate.ps1

# Windows cmd.exe / Git Bash
python -m venv .venv && .venv\Scripts\activate

pip install -e ".[dev]"          # installs django + dev tools from pyproject.toml
django-admin startproject config .
python manage.py startapp web
```

> **The scaffolder ships single files, not packages.** `startproject` writes one
> `config/settings.py` and `startapp` writes one `web/tests.py`. This template
> recommends a `config/settings/` package (`base`/`dev`/`prod`) and a `web/tests/`
> package instead. After scaffolding, **delete `config/settings.py` and `web/tests.py`**
> and replace them with the packages shown in [`example/`](example/). Point
> `manage.py`, `wsgi.py`, and `asgi.py` at `config.settings.dev`/`prod`.

## Recommended layout

```
config/             # project: settings/ package, urls.py, wsgi/asgi
  settings/         # base.py, dev.py, prod.py — read secrets from env vars
web/                # an app: keep apps small and focused
  models.py         # data models
  views.py          # view functions / class-based views
  urls.py           # app-level URL routing
  forms.py          # form + validation logic
  factories.py      # factory-boy factories for tests
  templates/web/    # app-namespaced templates
  tests/            # pytest-django tests (a package, not a single tests.py)
templates/          # project-wide base templates
static/             # CSS, JS, images (collected for prod)
manage.py
pyproject.toml      # deps + tooling config
```

## Stack guidance

- **Apps are small and focused**; split a growing app rather than letting one sprawl.
- **Settings per environment**: a `settings/` package (`base`, `dev`, `prod`); read secrets from env vars, never hard-code.
- **Models own the data rules**; use migrations for every schema change (`makemigrations` + `migrate`).
- **Forms/serializers validate at the boundary**; never trust request data directly.
- **Templates** stay logic-light; push logic into views/models. Namespace templates under `templates/<app>/`.
- **ORM discipline**: avoid N+1 with `select_related`/`prefetch_related`; index hot query paths.
- **Use the ORM and template auto-escaping** — they parameterize queries and encode output for you.
- **Testing**: pytest-django; factory-boy fixtures; test views, forms, and model methods.
- **Commands**: `python manage.py runserver` · `migrate` · `pytest` · `collectstatic`.

## Production

The `Dockerfile` runs `gunicorn config.wsgi:application` and serves static assets
with WhiteNoise (configured in `config/settings/prod.py`). Build and run:

```bash
docker build -t django-app .
docker run -p 8000:8000 \
  -e DJANGO_SECRET_KEY="$(python -c 'import secrets; print(secrets.token_urlsafe(50))')" \
  -e DJANGO_ALLOWED_HOSTS=example.com \
  django-app
```

`prod.py` enables HSTS, secure cookies, and SSL redirect, and reads
`DJANGO_ALLOWED_HOSTS` (required). Terminate TLS at your proxy/load balancer and
forward `X-Forwarded-Proto`. For Postgres, add `dj-database-url` and parse
`DATABASE_URL` (see the commented hook in `prod.py`).

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/). For Claude, copy it as `CLAUDE.md`; for Gemini, `GEMINI.md`.
