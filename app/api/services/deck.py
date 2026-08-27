from fastapi import HTTPException, status
from bson import ObjectId
from datetime import datetime, timezone
from db.mongodb import get_db
from schemas.deck import CreateDeckSchema, UpdateDeckSchema

def object_id_or_404(id: str) -> ObjectId:
    """Convertit un string en ObjectId — raise 400 if invalid"""
    try:
        return ObjectId(id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID format")

async def create_deck(data: CreateDeckSchema, user_id: str) -> dict:
    db = get_db()
    deck = {
        "user_id": user_id,
        "title": data.title,
        "categories": [c.value for c in data.categories],
        "tags": data.tags,
        "source_pdf_url": None,
        "is_archived": False,
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
    }
    result = await db.decks.insert_one(deck)
    deck["_id"] = str(result.inserted_id)
    return deck

async def get_decks(user_id: str, include_archived: bool = False) -> list:
    db = get_db()
    query = {"user_id": user_id}
    if not include_archived:
        query["is_archived"] = False

    cursor = db.decks.find(query).sort("created_at", -1)
    decks = []
    async for deck in cursor:
        deck["_id"] = str(deck["_id"])
        decks.append(deck)
    return decks

async def get_deck(deck_id: str, user_id: str) -> dict:
    db = get_db()
    deck = await db.decks.find_one({
        "_id": object_id_or_404(deck_id),
        "user_id": user_id
    })
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    deck["_id"] = str(deck["_id"])
    return deck

async def update_deck(deck_id: str, data: UpdateDeckSchema, user_id: str) -> dict:
    db = get_db()
    # On ne met à jour que les champs envoyés — exclude_none ignore les champs None
    updates = data.model_dump(exclude_none=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")

    updates["updated_at"] = datetime.now(timezone.utc)
    result = await db.decks.find_one_and_update(
        {"_id": object_id_or_404(deck_id), "user_id": user_id},
        {"$set": updates},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Deck not found")
    result["_id"] = str(result["_id"])
    return result

async def delete_deck(deck_id: str, user_id: str) -> dict:
    db = get_db()
    oid = object_id_or_404(deck_id)

    deck = await db.decks.find_one({"_id": oid, "user_id": user_id})
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")

    # Supprime le deck et toutes ses cartes + review states associés
    await db.cards.delete_many({"deck_id": deck_id})
    await db.review_states.delete_many({"deck_id": deck_id})
    await db.decks.delete_one({"_id": oid})

    return {"message": "Deck deleted successfully"}

async def toggle_archive(deck_id: str, user_id: str) -> dict:
    db = get_db()
    deck = await db.decks.find_one({
        "_id": object_id_or_404(deck_id),
        "user_id": user_id
    })
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")

    new_status = not deck["is_archived"]
    result = await db.decks.find_one_and_update(
        {"_id": object_id_or_404(deck_id)},
        {"$set": {"is_archived": new_status, "updated_at": datetime.now(timezone.utc)}},
        return_document=True
    )
    result["_id"] = str(result["_id"])
    return result