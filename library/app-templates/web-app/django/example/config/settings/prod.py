"""Production settings. DJANGO_SETTINGS_MODULE=config.settings.prod

Everything sensitive comes from the environment. This module intentionally has
no defaults for secrets — a missing var should fail loudly at startup.
"""

import os

from .base import *  # noqa: F401,F403

DEBUG = False

# Required: comma-separated list, e.g. "example.com,www.example.com".
ALLOWED_HOSTS = [h for h in os.environ["DJANGO_ALLOWED_HOSTS"].split(",") if h]

# Serve compressed, hashed static files via WhiteNoise.
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
    },
}

# HTTPS / security hardening. Terminate TLS at the proxy and forward the header.
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SECURE_CONTENT_TYPE_NOSNIFF = True

# Optional Postgres via DATABASE_URL (parse with dj-database-url if you add it).
if os.environ.get("DATABASE_URL"):
    # pip install dj-database-url, then:
    # import dj_database_url
    # DATABASES["default"] = dj_database_url.parse(os.environ["DATABASE_URL"])
    pass
