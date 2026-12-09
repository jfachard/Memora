from datetime import datetime, timezone

from fastapi import HTTPException

from db.mongodb import get_db
from schemas.card import CreateCardSchema, UpdateCardSchema
from schemas.common import (
    CARDS_DEFAULT_LIMIT,
    CARDS_MAX_LIMIT,
    clamp_limit,
    clamp_offset,
)
from services.deck import get_deck, object_id_or_404
from services.serialize import normalize_card_doc, page_dict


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
    return normalize_card_doc(card)


async def get_cards(
    deck_id: str,
    user_id: str,
    limit: int | None = None,
    offset: int | None = None,
) -> dict:
    await get_deck(deck_id, user_id)

    page_limit = clamp_limit(limit, CARDS_DEFAULT_LIMIT, CARDS_MAX_LIMIT)
    page_offset = clamp_offset(offset)

    db = get_db()
    query = {"deck_id": deck_id}
    total = await db.cards.count_documents(query)
    cursor = (
        db.cards.find(query)
        .sort("created_at", -1)
        .skip(page_offset)
        .limit(page_limit)
    )
    cards = [normalize_card_doc(card) async for card in cursor]
    return page_dict(cards, total, page_limit, page_offset)


async def get_card(deck_id: str, card_id: str, user_id: str) -> dict:
    await get_deck(deck_id, user_id)

    db = get_db()
    card = await db.cards.find_one({
        "_id": object_id_or_404(card_id),
        "deck_id": deck_id,
    })
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")
    return normalize_card_doc(card)


async def update_card(
    deck_id: str,
    card_id: str,
    data: UpdateCardSchema,
    user_id: str,
) -> dict:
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
    return normalize_card_doc(result)


async def delete_card(deck_id: str, card_id: str, user_id: str) -> dict:
    await get_deck(deck_id, user_id)

    db = get_db()
    oid = object_id_or_404(card_id)

    card = await db.cards.find_one({"_id": oid, "deck_id": deck_id})
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")

    await db.review_states.delete_many({"card_id": card_id})
    await db.review_logs.delete_many({"card_id": card_id})
    await db.cards.delete_one({"_id": oid})

    return {"message": "Card deleted successfully"}
