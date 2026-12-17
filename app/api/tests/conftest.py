"""Shared pytest fixtures for Memora API tests."""

from __future__ import annotations

import os

# Settings() loads at import time — keep CI/local runnable without a real .env.
os.environ.setdefault("MONGODB_URL", "mongodb://localhost:27017")
os.environ.setdefault("MONGODB_DB", "memora_test")
os.environ.setdefault("JWT_SECRET", "test-secret-key-for-ci")

from unittest.mock import AsyncMock

import pytest
from fastapi.testclient import TestClient

from main import app
from tests.helpers import USER_ID, auth_header as make_auth_header


@pytest.fixture(autouse=True)
def _skip_mongo_lifecycle(monkeypatch: pytest.MonkeyPatch):
    """HTTP/unit tests mock services — don't require a live Mongo on startup."""

    async def _noop() -> None:
        return None

    monkeypatch.setattr("main.connect_db", _noop)
    monkeypatch.setattr("main.close_db", _noop)
    monkeypatch.setattr("main.ensure_indexes", _noop)
    monkeypatch.setattr("main.run_startup_maintenance", _noop)


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


@pytest.fixture
def auth_header() -> dict[str, str]:
    return make_auth_header(0)


@pytest.fixture
def patch_current_user(monkeypatch: pytest.MonkeyPatch):
    """Stub DB token_version lookup used by get_current_user."""

    def _apply(version: int = 0):
        db = AsyncMock()
        db.users.find_one = AsyncMock(return_value={"token_version": version})
        monkeypatch.setattr("core.dependencies.get_db", lambda: db)
        return db

    return _apply


__all__ = ["USER_ID", "client", "auth_header", "patch_current_user"]
