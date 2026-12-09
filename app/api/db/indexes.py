from db.mongodb import get_db


async def ensure_indexes() -> None:
    db = get_db()

    await db.users.create_index("email", unique=True)
    await db.users.create_index("username", unique=True)
    await db.users.create_index("password_reset_token_hash", sparse=True)

    await db.decks.create_index([("user_id", 1), ("is_archived", 1)])
    await db.decks.create_index([("user_id", 1), ("created_at", -1)])

    await db.cards.create_index("deck_id")
    await db.cards.create_index([("deck_id", 1), ("created_at", -1)])

    await db.review_states.create_index(
        [("user_id", 1), ("card_id", 1)],
        unique=True,
    )
    await db.review_states.create_index([("user_id", 1), ("next_review_at", 1)])
    await db.review_states.create_index("deck_id")

    await db.review_logs.create_index([("user_id", 1), ("reviewed_at", -1)])
    await db.review_logs.create_index("card_id")

    await db.study_streaks.create_index(
        [("user_id", 1), ("date", 1)],
        unique=True,
    )
