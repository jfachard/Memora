import secrets
from datetime import datetime, timedelta, timezone

from bson import ObjectId
from fastapi import HTTPException, status

from core.config import settings
from core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    hash_reset_token,
    verify_password,
)
from core.timezone_utils import DEFAULT_TIMEZONE
from db.mongodb import get_db
from schemas.user import LoginSchema, RegisterSchema, UpdateProfileSchema

INVALID_CREDENTIALS = "Invalid email or password"


def _tokens_for_user(user_id: str, token_version: int) -> dict:
    return {
        "access_token": create_access_token(user_id, token_version),
        "refresh_token": create_refresh_token(user_id, token_version),
    }


def _public_user(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "username": user["username"],
        "email": user["email"],
        "timezone": user.get("timezone") or DEFAULT_TIMEZONE,
        "created_at": user["created_at"],
    }


async def register(data: RegisterSchema) -> dict:
    db = get_db()

    existing = await db.users.find_one({
        "$or": [
            {"email": data.email},
            {"username": data.username},
        ]
    })
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email or username already taken",
        )

    user = {
        "username": data.username,
        "email": data.email,
        "password_hash": hash_password(data.password),
        "token_version": 0,
        "timezone": data.timezone or DEFAULT_TIMEZONE,
        "created_at": datetime.now(timezone.utc),
    }
    result = await db.users.insert_one(user)
    user_id = str(result.inserted_id)
    return _tokens_for_user(user_id, 0)


async def login(data: LoginSchema) -> dict:
    db = get_db()

    user = await db.users.find_one({"email": data.email})
    if not user or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=INVALID_CREDENTIALS,
        )

    user_id = str(user["_id"])
    return _tokens_for_user(user_id, user.get("token_version", 0))


async def refresh(refresh_token: str) -> dict:
    payload = decode_token(refresh_token)

    if payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid token type")

    db = get_db()
    user = await db.users.find_one({"_id": ObjectId(payload["sub"])})

    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    if user.get("token_version", 0) != payload.get("token_version"):
        raise HTTPException(status_code=401, detail="Refresh token has been revoked")

    user_id = str(user["_id"])
    return _tokens_for_user(user_id, user.get("token_version", 0))


async def logout(user_id: str) -> dict:
    db = get_db()
    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$inc": {"token_version": 1}},
    )
    return {"message": "Logged out successfully"}


async def get_me(user_id: str) -> dict:
    db = get_db()
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return _public_user(user)


async def update_profile(user_id: str, data: UpdateProfileSchema) -> dict:
    updates = data.model_dump(exclude_none=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")

    db = get_db()
    result = await db.users.find_one_and_update(
        {"_id": ObjectId(user_id)},
        {"$set": updates},
        return_document=True,
    )
    if not result:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return _public_user(result)


async def change_password(user_id: str, current_password: str, new_password: str) -> dict:
    db = get_db()
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    if not verify_password(current_password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid password",
        )

    new_version = user.get("token_version", 0) + 1
    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {
            "$set": {
                "password_hash": hash_password(new_password),
                "token_version": new_version,
            },
            "$unset": {
                "password_reset_token_hash": "",
                "password_reset_expires": "",
            },
        },
    )
    return _tokens_for_user(user_id, new_version)


async def forgot_password(email: str) -> dict:
    """Always returns the same message to avoid email enumeration."""
    db = get_db()
    user = await db.users.find_one({"email": email})
    response: dict = {
        "message": "If an account exists for that email, a reset link has been sent.",
    }

    if not user:
        return response

    raw_token = secrets.token_urlsafe(32)
    expires = datetime.now(timezone.utc) + timedelta(
        minutes=settings.password_reset_expire_minutes,
    )
    await db.users.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "password_reset_token_hash": hash_reset_token(raw_token),
                "password_reset_expires": expires,
            }
        },
    )

    reset_url = f"{settings.app_public_url.rstrip('/')}/auth/reset-password?token={raw_token}"
    print(f"[memora] password reset for {email}: {reset_url}")

    if settings.auth_expose_reset_token:
        response["reset_token"] = raw_token

    return response


async def reset_password(token: str, new_password: str) -> dict:
    db = get_db()
    now = datetime.now(timezone.utc)
    token_hash = hash_reset_token(token)
    matched = await db.users.find_one({"password_reset_token_hash": token_hash})

    if not matched:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token",
        )

    expires = matched.get("password_reset_expires")
    if expires is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token",
        )
    if expires.tzinfo is None:
        expires = expires.replace(tzinfo=timezone.utc)
    if expires < now:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token",
        )

    new_version = matched.get("token_version", 0) + 1
    user_id = str(matched["_id"])
    await db.users.update_one(
        {"_id": matched["_id"]},
        {
            "$set": {
                "password_hash": hash_password(new_password),
                "token_version": new_version,
            },
            "$unset": {
                "password_reset_token_hash": "",
                "password_reset_expires": "",
            },
        },
    )
    return _tokens_for_user(user_id, new_version)


async def delete_account(user_id: str, password: str) -> dict:
    db = get_db()
    oid = ObjectId(user_id)
    user = await db.users.find_one({"_id": oid})
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    if not verify_password(password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid password",
        )

    deck_ids: list[str] = []
    async for deck in db.decks.find({"user_id": user_id}, {"_id": 1}):
        deck_ids.append(str(deck["_id"]))

    if deck_ids:
        await db.cards.delete_many({"deck_id": {"$in": deck_ids}})
        await db.decks.delete_many({"user_id": user_id})

    await db.review_states.delete_many({"user_id": user_id})
    await db.review_logs.delete_many({"user_id": user_id})
    await db.study_streaks.delete_many({"user_id": user_id})
    await db.users.delete_one({"_id": oid})

    return {"message": "Account deleted successfully"}


async def get_user_timezone(user_id: str) -> str:
    db = get_db()
    user = await db.users.find_one({"_id": ObjectId(user_id)}, {"timezone": 1})
    if not user:
        return DEFAULT_TIMEZONE
    return user.get("timezone") or DEFAULT_TIMEZONE
