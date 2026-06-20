"""Local development settings. DJANGO_SETTINGS_MODULE=config.settings.dev"""

import os

from .base import *  # noqa: F401,F403

DEBUG = os.environ.get("DJANGO_DEBUG", "1").lower() in {"1", "true", "yes"}

ALLOWED_HOSTS = ["localhost", "127.0.0.1", "[::1]"]

# Easier debugging during development.
EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
