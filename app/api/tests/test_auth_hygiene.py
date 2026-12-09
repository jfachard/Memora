from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from bson import ObjectId
from fastapi import HTTPException

from core.rate_limit import SlidingWindowLimiter
from core.security import hash_password
from schemas.user import LoginSchema
from services import auth as auth_service


def test_login_uses_generic_invalid_credentials_when_email_missing():
    db = MagicMock()
    db.users.find_one = AsyncMock(return_value=None)

    async def run():
        with patch("services.auth.get_db", return_value=db):
            with pytest.raises(HTTPException) as exc:
                await auth_service.login(
                    LoginSchema(email="missing@example.com", password="password1"),
                )
            return exc.value

    error = __import__("asyncio").run(run())
    assert error.status_code == 401
    assert error.detail == auth_service.INVALID_CREDENTIALS


def test_login_uses_generic_invalid_credentials_when_password_wrong():
    db = MagicMock()
    db.users.find_one = AsyncMock(
        return_value={
            "_id": ObjectId(),
            "email": "user@example.com",
            "password_hash": hash_password("correct-password"),
            "token_version": 0,
        }
    )

    async def run():
        with patch("services.auth.get_db", return_value=db):
            with pytest.raises(HTTPException) as exc:
                await auth_service.login(
                    LoginSchema(email="user@example.com", password="wrong-password"),
                )
            return exc.value

    error = __import__("asyncio").run(run())
    assert error.status_code == 401
    assert error.detail == auth_service.INVALID_CREDENTIALS


def test_change_password_returns_fresh_tokens():
    user_id = ObjectId()
    db = MagicMock()
    db.users.find_one = AsyncMock(
        return_value={
            "_id": user_id,
            "password_hash": hash_password("old-password"),
            "token_version": 2,
        }
    )
    db.users.update_one = AsyncMock()

    async def run():
        with patch("services.auth.get_db", return_value=db):
            return await auth_service.change_password(
                str(user_id),
                "old-password",
                "new-password",
            )

    tokens = __import__("asyncio").run(run())
    assert "access_token" in tokens
    assert "refresh_token" in tokens
    update = db.users.update_one.call_args.args[1]
    assert update["$set"]["token_version"] == 3


def test_forgot_and_reset_password_flow():
    user_id = ObjectId()
    db = MagicMock()
    user = {
        "_id": user_id,
        "email": "user@example.com",
        "token_version": 1,
        "password_hash": hash_password("old-password"),
    }
    stored = {}

    async def update_one(query, update):
        if "$set" in update:
            stored.update(update["$set"])
            user.update(update["$set"])
        if "$unset" in update:
            for key in update["$unset"]:
                stored.pop(key, None)
                user.pop(key, None)
        return MagicMock()

    db.users.find_one = AsyncMock(side_effect=lambda query: (
        user if query.get("email") == "user@example.com"
        or query.get("password_reset_token_hash") == stored.get("password_reset_token_hash")
        else None
    ))
    db.users.update_one = AsyncMock(side_effect=update_one)

    async def run():
        with patch("services.auth.get_db", return_value=db), \
             patch("services.auth.settings") as settings:
            settings.password_reset_expire_minutes = 30
            settings.auth_expose_reset_token = True
            settings.app_public_url = "http://localhost:3000"
            forgot = await auth_service.forgot_password("user@example.com")
            assert forgot["reset_token"]
            return await auth_service.reset_password(
                forgot["reset_token"],
                "brand-new-password",
            )

    tokens = __import__("asyncio").run(run())
    assert "access_token" in tokens
    assert "password_reset_token_hash" not in user


def test_sliding_window_limiter_blocks_after_limit():
    limiter = SlidingWindowLimiter(limit=2, window_seconds=60)
    limiter.hit("ip")
    limiter.hit("ip")
    with pytest.raises(HTTPException) as exc:
        limiter.hit("ip")
    assert exc.value.status_code == 429
