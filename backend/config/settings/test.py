import dj_database_url

from .base import *  # noqa: F403

DEBUG = False

DATABASES = {
    "default": dj_database_url.config(
        default="postgres://vendorhub:vendorhub@db:5432/vendorhub",
        conn_max_age=0,
    )
}

PASSWORD_HASHERS = [
    "django.contrib.auth.hashers.MD5PasswordHasher",
]

CELERY_TASK_ALWAYS_EAGER = True
CELERY_TASK_EAGER_PROPAGATES = True

USE_S3_STORAGE = False
