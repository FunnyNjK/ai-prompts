# syntax=docker/dockerfile:1
FROM python:3.12-slim AS base

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    DJANGO_SETTINGS_MODULE=config.settings.prod

WORKDIR /app

# Install dependencies first for better layer caching.
COPY pyproject.toml ./
RUN pip install --no-cache-dir .

COPY . .

# Collect static files; WhiteNoise serves them in production.
# DJANGO_SECRET_KEY is only needed at build time for collectstatic.
RUN DJANGO_SECRET_KEY=build-time DJANGO_ALLOWED_HOSTS=* \
    python manage.py collectstatic --noinput

# Run as a non-root user.
RUN useradd --create-home appuser
USER appuser

EXPOSE 8000

# gunicorn serves the WSGI app; WhiteNoise (middleware) serves static assets.
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "3"]
