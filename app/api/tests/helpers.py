"""Shared constants/helpers for API tests (importable; conftest is for fixtures)."""

from datetime import datetime, timezone

from core.security import create_access_token

USER_ID = "507f1f77bcf86cd799439011"
NOW = datetime(2026, 8, 28, 14, 30, tzinfo=timezone.utc)


def auth_header(version: int = 0) -> dict[str, str]:
    return {"Authorization": f"Bearer {create_access_token(USER_ID, version)}"}
