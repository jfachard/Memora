from fastapi import HTTPException, status
from core.security import hash_password, verify_password, create_access_token, create_refresh_token, decode_token
from db.mongodb import get_db
from schemas.user import RegisterSchema, LoginSchema
from bson import ObjectId
from datetime import datetime

async def register(data: RegisterSchema) -> dict:
    db = get_db()

    # Vérifie si email ou username déjà pris
    # Equivalent du findFirst({ where: { OR: [...] } }) de Prisma
    existing = await db.users.find_one({
        "$or": [
            {"email": data.email},
            {"username": data.username}
        ]
    })
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email or username already taken"
        )

    # Crée l'user en base
    user = {
        "username": data.username,
        "email": data.email,
        "password_hash": hash_password(data.password),
        "token_version": 0,
        "created_at": datetime.utcnow()
    }
    result = await db.users.insert_one(user)
    user_id = str(result.inserted_id)   # MongoDB retourne un ObjectId, on le convertit en string

    return {
        "access_token": create_access_token(user_id),
        "refresh_token": create_refresh_token(user_id, 0)
    }

async def login(data: LoginSchema) -> dict:
    db = get_db()

    user = await db.users.find_one({"email": data.email})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email not found"
        )

    if not verify_password(data.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid password"
        )

    user_id = str(user["_id"])
    return {
        "access_token": create_access_token(user_id),
        "refresh_token": create_refresh_token(user_id, user["token_version"])
    }

async def refresh(refresh_token: str) -> dict:
    payload = decode_token(refresh_token)

    if payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid token type")

    db = get_db()
    user = await db.users.find_one({"_id": ObjectId(payload["sub"])})

    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    # Vérifie que le tokenVersion correspond — si l'user s'est déconnecté, ça ne match plus
    if user["token_version"] != payload["token_version"]:
        raise HTTPException(status_code=401, detail="Refresh token has been revoked")

    user_id = str(user["_id"])
    return {
        "access_token": create_access_token(user_id),
        "refresh_token": create_refresh_token(user_id, user["token_version"])
    }

async def logout(user_id: str) -> dict:
    db = get_db()
    # Incrémente tokenVersion — invalide tous les refresh tokens existants
    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$inc": {"token_version": 1}}   # $inc est l'équivalent de { increment: 1 } de Prisma
    )
    return {"message": "Logged out successfully"}


def _public_user(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "username": user["username"],
        "email": user["email"],
        "created_at": user["created_at"],
    }


async def get_me(user_id: str) -> dict:
    db = get_db()
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return _public_user(user)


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

    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {
            "$set": {"password_hash": hash_password(new_password)},
            "$inc": {"token_version": 1},
        },
    )
    return {"message": "Password updated successfully"}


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