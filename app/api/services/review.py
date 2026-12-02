from datetime import datetime, time, timedelta, timezone

from fastapi import HTTPException

from db.mongodb import get_db
from services.deck import get_deck, object_id_or_404
from services.sm2 import compute_sm2

DEFAULT_EASE_FACTOR = 2.5
DEFAULT_INTERVAL = 0
DEFAULT_REPETITIONS = 0


def as_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def start_of_next_day(now: datetime) -> datetime:
    now = as_utc(now)
    return datetime.combine(now.date() + timedelta(days=1), time.min, tzinfo=timezone.utc)


def is_due(next_review_at: datetime | None, now: datetime) -> bool:
    """Due when unset or scheduled at/before now (supports sub-day Again delays)."""
    if next_review_at is None:
        return True
    return as_utc(next_review_at) <= as_utc(now)


def streak_date(now: datetime) -> str:
    return as_utc(now).date().isoformat()


def _serialize(doc: dict) -> dict:
    if "_id" in doc:
        doc["_id"] = str(doc["_id"])
    return doc


async def get_due_cards(user_id: str, deck_id: str | None = None) -> list:
    now = datetime.now(timezone.utc)
    db = get_db()

    if deck_id is not None:
        await get_deck(deck_id, user_id)
        deck_ids = [deck_id]
    else:
        decks = await db.decks.find(
            {"user_id": user_id, "is_archived": False},
            {"_id": 1},
        ).to_list(None)
        deck_ids = [str(deck["_id"]) for deck in decks]

    if not deck_ids:
        return []

    cards = await db.cards.find({"deck_id": {"$in": deck_ids}}).to_list(None)
    if not cards:
        return []

    card_ids = [str(card["_id"]) for card in cards]
    states = await db.review_states.find(
        {"user_id": user_id, "card_id": {"$in": card_ids}},
    ).to_list(None)
    state_by_card = {state["card_id"]: state for state in states}

    due = []
    for card in cards:
        cid = str(card["_id"])
        state = state_by_card.get(cid)
        next_review_at = state.get("next_review_at") if state else None
        if not is_due(next_review_at, now):
            continue

        card["_id"] = cid
        card["review_state"] = _serialize(state) if state else None
        due.append(card)

    due.sort(key=_due_sort_key)
    return due


def _due_sort_key(card: dict):
    state = card.get("review_state")
    if not state or not state.get("next_review_at"):
        return (0, datetime.min.replace(tzinfo=timezone.utc))
    return (1, as_utc(state["next_review_at"]))


async def grade_card(card_id: str, grade: int, user_id: str) -> dict:
    now = datetime.now(timezone.utc)
    db = get_db()

    card = await db.cards.find_one({"_id": object_id_or_404(card_id)})
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")

    deck = await db.decks.find_one({
        "_id": object_id_or_404(card["deck_id"]),
        "user_id": user_id,
    })
    if not deck:
        raise HTTPException(status_code=404, detail="Card not found")

    state = await db.review_states.find_one({"user_id": user_id, "card_id": card_id})
    if state is None:
        ease_factor = DEFAULT_EASE_FACTOR
        interval = DEFAULT_INTERVAL
        repetitions = DEFAULT_REPETITIONS
    else:
        ease_factor = state["ease_factor"]
        interval = state["interval"]
        repetitions = state["repetitions"]

    interval_before = interval
    result = compute_sm2(ease_factor, interval, repetitions, grade, now=now)

    updates = {
        "ease_factor": result.ease_factor,
        "interval": result.interval,
        "repetitions": result.repetitions,
        "last_grade": grade,
        "next_review_at": result.next_review_at,
        "last_reviewed_at": now,
        "deck_id": card["deck_id"],
    }

    if state is None:
        doc = {
            "card_id": card_id,
            "user_id": user_id,
            **updates,
        }
        insert = await db.review_states.insert_one(doc)
        doc["_id"] = str(insert.inserted_id)
    else:
        await db.review_states.update_one({"_id": state["_id"]}, {"$set": updates})

    await db.review_logs.insert_one({
        "card_id": card_id,
        "user_id": user_id,
        "grade": grade,
        "interval_before": interval_before,
        "interval_after": result.interval,
        "reviewed_at": now,
    })

    await db.study_streaks.update_one(
        {"user_id": user_id, "date": streak_date(now)},
        {
            "$inc": {"cards_reviewed": 1},
            "$setOnInsert": {"user_id": user_id, "date": streak_date(now)},
        },
        upsert=True,
    )

    return {
        "card_id": card_id,
        "ease_factor": result.ease_factor,
        "interval": result.interval,
        "repetitions": result.repetitions,
        "next_review_at": result.next_review_at,
        "last_grade": grade,
    }
