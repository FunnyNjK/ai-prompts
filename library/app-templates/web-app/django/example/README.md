# example/

A minimal, runnable Django project demonstrating the recommended layout. It
lives under `example/` so its `config/` and `manage.py` don't collide with the
files Django's scaffolder generates at your repo root.

```
example/
  manage.py
  conftest.py            # loads .env before settings import (pytest)
  config/
    __init__.py
    urls.py
    wsgi.py · asgi.py
    settings/            # split settings: base / dev / prod (read os.environ)
      __init__.py
      base.py
      dev.py
      prod.py
  templates/
    base.html            # project-wide base template
  web/                   # the example app
    models.py            # Article model
    views.py             # list / detail / create views
    forms.py             # ArticleForm with boundary validation
    urls.py · admin.py · apps.py
    factories.py         # factory-boy ArticleFactory
    migrations/0001_initial.py
    templates/web/       # app-namespaced templates
    tests/
      test_models.py · test_forms.py · test_views.py
```

## Run it

```bash
# from this example/ directory, with the project venv active and deps installed
cp ../.env.example .env          # PowerShell: Copy-Item ..\.env.example .env
python manage.py migrate
python manage.py runserver
pytest
```

## Using it for real

Don't copy `example/` wholesale. Instead, scaffold a fresh project at your repo
root (`django-admin startproject config .`, `python manage.py startapp web`),
then lift these files in: replace the single `settings.py` with the
`config/settings/` package, replace `tests.py` with a `tests/` package, and use
`models.py` / `views.py` / `forms.py` / `factories.py` as the pattern.
