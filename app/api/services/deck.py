from datetime import datetime, timezone

from bson import ObjectId
from fastapi import HTTPException

from db.mongodb import get_db
from schemas.deck import CreateDeckSchema, UpdateDeckSchema
from services.serialize import normalize_deck_doc


def object_id_or_404(id: str) -> ObjectId:
    """Convertit un string en ObjectId — raise 400 if invalid"""
    try:
        return ObjectId(id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID format")


async def create_deck(data: CreateDeckSchema, user_id: str) -> dict:
    db = get_db()
    now = datetime.now(timezone.utc)
    deck = {
        "user_id": user_id,
        "title": data.title,
        "categories": [c.value for c in data.categories],
        "tags": data.tags,
        "source_pdf_url": None,
        "is_archived": False,
        "created_at": now,
        "updated_at": now,
    }
    result = await db.decks.insert_one(deck)
    deck["_id"] = str(result.inserted_id)
    return normalize_deck_doc(deck)


async def get_decks(user_id: str, include_archived: bool = False) -> list:
    db = get_db()
    query: dict = {"user_id": user_id}
    if not include_archived:
        query["is_archived"] = False

    cursor = db.decks.find(query).sort("created_at", -1)
    decks = []
    async for deck in cursor:
        decks.append(normalize_deck_doc(deck))
    return decks


async def get_deck(deck_id: str, user_id: str) -> dict:
    db = get_db()
    deck = await db.decks.find_one({
        "_id": object_id_or_404(deck_id),
        "user_id": user_id,
    })
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    return normalize_deck_doc(deck)


async def update_deck(deck_id: str, data: UpdateDeckSchema, user_id: str) -> dict:
    db = get_db()
    updates = data.model_dump(exclude_none=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")

    if "categories" in updates:
        updates["categories"] = [
            c.value if hasattr(c, "value") else c for c in updates["categories"]
        ]

    updates["updated_at"] = datetime.now(timezone.utc)
    result = await db.decks.find_one_and_update(
        {"_id": object_id_or_404(deck_id), "user_id": user_id},
        {"$set": updates, "$unset": {"category": ""}},
        return_document=True,
    )
    if not result:
        raise HTTPException(status_code=404, detail="Deck not found")
    return normalize_deck_doc(result)


async def delete_deck(deck_id: str, user_id: str) -> dict:
    db = get_db()
    oid = object_id_or_404(deck_id)

    deck = await db.decks.find_one({"_id": oid, "user_id": user_id})
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")

    card_ids = [
        str(card["_id"])
        async for card in db.cards.find({"deck_id": deck_id}, {"_id": 1})
    ]

    await db.cards.delete_many({"deck_id": deck_id})
    await db.review_states.delete_many({"deck_id": deck_id})
    if card_ids:
        await db.review_states.delete_many({"card_id": {"$in": card_ids}})
        await db.review_logs.delete_many({"card_id": {"$in": card_ids}})
    await db.decks.delete_one({"_id": oid})

    return {"message": "Deck deleted successfully"}


async def toggle_archive(deck_id: str, user_id: str) -> dict:
    db = get_db()
    deck = await db.decks.find_one({
        "_id": object_id_or_404(deck_id),
        "user_id": user_id,
    })
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")

    new_status = not deck["is_archived"]
    result = await db.decks.find_one_and_update(
        {"_id": object_id_or_404(deck_id)},
        {
            "$set": {
                "is_archived": new_status,
                "updated_at": datetime.now(timezone.utc),
            }
        },
        return_document=True,
    )
    return normalize_deck_doc(result)
