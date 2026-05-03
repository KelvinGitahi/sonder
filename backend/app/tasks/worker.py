"""
Celery worker entry point.

Usage: celery -A app.tasks.worker worker --loglevel=info
"""

from app.tasks import celery_app  # noqa: F401
