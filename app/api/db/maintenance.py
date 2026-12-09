"""One-shot data hygiene run on API startup."""

from db.mongodb import get_db


async def backfill_review_state_deck_ids() -> int:
    """Fill missing review_states.deck_id from the related card."""
    db = get_db()
    fixed = 0

    cursor = db.review_states.find(
        {"$or": [{"deck_id": {"$exists": False}}, {"deck_id": None}]},
        {"_id": 1, "card_id": 1},
    )
    async for state in cursor:
        card = await db.cards.find_one({"_id": state["card_id"]}, {"deck_id": 1})
        if not card:
            # card_id may be stored as string while _id is ObjectId
            from bson import ObjectId
            from bson.errors import InvalidId

            try:
                card = await db.cards.find_one(
                    {"_id": ObjectId(state["card_id"])},
                    {"deck_id": 1},
                )
            except (InvalidId, TypeError):
                card = None

        if not card or not card.get("deck_id"):
            continue

        await db.review_states.update_one(
            {"_id": state["_id"]},
            {"$set": {"deck_id": card["deck_id"]}},
        )
        fixed += 1

    return fixed


async def purge_orphan_review_data() -> dict:
    """Remove review_states/logs whose card no longer exists."""
    db = get_db()
    card_ids = {
        str(doc["_id"])
        async for doc in db.cards.find({}, {"_id": 1})
    }

    states_deleted = 0
    logs_deleted = 0

    async for state in db.review_states.find({}, {"_id": 1, "card_id": 1}):
        if str(state.get("card_id")) not in card_ids:
            await db.review_states.delete_one({"_id": state["_id"]})
            states_deleted += 1

    async for log in db.review_logs.find({}, {"_id": 1, "card_id": 1}):
        if str(log.get("card_id")) not in card_ids:
            await db.review_logs.delete_one({"_id": log["_id"]})
            logs_deleted += 1

    return {"states": states_deleted, "logs": logs_deleted}


async def run_startup_maintenance() -> None:
    fixed = await backfill_review_state_deck_ids()
    purged = await purge_orphan_review_data()
    if fixed or purged["states"] or purged["logs"]:
        print(
            f"[memora] maintenance: backfilled_deck_id={fixed}, "
            f"purged_states={purged['states']}, purged_logs={purged['logs']}"
        )
