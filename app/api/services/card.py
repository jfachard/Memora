from fastapi import HTTPException
from datetime import datetime, timezone
from db.mongodb import get_db
from schemas.card import CreateCardSchema, UpdateCardSchema
from services.deck import object_id_or_404, get_deck


async def create_card(deck_id: str, data: CreateCardSchema, user_id: str) -> dict:
    await get_deck(deck_id, user_id)

    db = get_db()
    now = datetime.now(timezone.utc)
    card = {
        "deck_id": deck_id,
        "front_text": data.front_text,
        "back_text": data.back_text,
        "front_image_url": data.front_image_url,
        "back_image_url": data.back_image_url,
        "created_at": now,
        "updated_at": now,
    }
    result = await db.cards.insert_one(card)
    card["_id"] = str(result.inserted_id)
    return card


async def get_cards(deck_id: str, user_id: str) -> list:
    await get_deck(deck_id, user_id)

    db = get_db()
    cursor = db.cards.find({"deck_id": deck_id}).sort("created_at", -1)
    cards = []
    async for card in cursor:
        card["_id"] = str(card["_id"])
        cards.append(card)
    return cards


async def get_card(deck_id: str, card_id: str, user_id: str) -> dict:
    await get_deck(deck_id, user_id)

    db = get_db()
    card = await db.cards.find_one({
        "_id": object_id_or_404(card_id),
        "deck_id": deck_id,
    })
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")
    card["_id"] = str(card["_id"])
    return card


async def update_card(deck_id: str, card_id: str, data: UpdateCardSchema, user_id: str) -> dict:
    await get_deck(deck_id, user_id)

    updates = data.model_dump(exclude_none=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")

    updates["updated_at"] = datetime.now(timezone.utc)

    db = get_db()
    result = await db.cards.find_one_and_update(
        {"_id": object_id_or_404(card_id), "deck_id": deck_id},
        {"$set": updates},
        return_document=True,
    )
    if not result:
        raise HTTPException(status_code=404, detail="Card not found")
    result["_id"] = str(result["_id"])
    return result


async def delete_card(deck_id: str, card_id: str, user_id: str) -> dict:
    await get_deck(deck_id, user_id)

    db = get_db()
    oid = object_id_or_404(card_id)

    card = await db.cards.find_one({"_id": oid, "deck_id": deck_id})
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")

    await db.review_states.delete_many({"card_id": card_id})
    await db.cards.delete_one({"_id": oid})

    return {"message": "Card deleted successfully"}