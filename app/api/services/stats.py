from datetime import date, datetime, timedelta, timezone

from db.mongodb import get_db
from services.review import as_utc

MASTERED_INTERVAL = 21
HEATMAP_DAYS = 365
HISTORY_DAYS = 90


def _today(now: datetime) -> date:
    return as_utc(now).date()


def _date_range(end: date, days: int) -> list[date]:
    start = end - timedelta(days=days - 1)
    return [start + timedelta(days=i) for i in range(days)]


def _active_streak_dates(streak_docs: list[dict]) -> set[str]:
    return {
        doc["date"]
        for doc in streak_docs
        if doc.get("cards_reviewed", 0) > 0
    }


def _current_streak(active_dates: set[str], today: date) -> int:
    if today.isoformat() in active_dates:
        cursor = today
    elif (today - timedelta(days=1)).isoformat() in active_dates:
        cursor = today - timedelta(days=1)
    else:
        return 0

    streak = 0
    while cursor.isoformat() in active_dates:
        streak += 1
        cursor -= timedelta(days=1)
    return streak


def _longest_streak(active_dates: set[str]) -> int:
    if not active_dates:
        return 0

    dates = sorted(active_dates)
    longest = 1
    run = 1
    for i in range(1, len(dates)):
        prev = date.fromisoformat(dates[i - 1])
        curr = date.fromisoformat(dates[i])
        if (curr - prev).days == 1:
            run += 1
            longest = max(longest, run)
        else:
            run = 1
    return longest


def _cards_by_category(
    card_ids: list[str],
    state_by_card: dict[str, dict],
) -> tuple[int, int, int]:
    new = 0
    learning = 0
    mastered = 0

    for card_id in card_ids:
        state = state_by_card.get(card_id)
        if state is None:
            new += 1
            continue
        if state.get("interval", 0) >= MASTERED_INTERVAL:
            mastered += 1
        else:
            learning += 1

    return new, learning, mastered


async def get_streak_stats(user_id: str) -> dict:
    now = datetime.now(timezone.utc)
    today = _today(now)
    start = today - timedelta(days=HEATMAP_DAYS - 1)

    db = get_db()
    all_streak_docs = await db.study_streaks.find(
        {"user_id": user_id, "cards_reviewed": {"$gt": 0}},
        {"date": 1, "cards_reviewed": 1},
    ).to_list(None)
    active_dates = _active_streak_dates(all_streak_docs)

    heatmap_docs = await db.study_streaks.find(
        {
            "user_id": user_id,
            "date": {
                "$gte": start.isoformat(),
                "$lte": today.isoformat(),
            },
        },
    ).to_list(None)
    counts_by_date = {doc["date"]: doc.get("cards_reviewed", 0) for doc in heatmap_docs}

    activity = [
        {"date": day.isoformat(), "cards_reviewed": counts_by_date.get(day.isoformat(), 0)}
        for day in _date_range(today, HEATMAP_DAYS)
    ]

    return {
        "current_streak": _current_streak(active_dates, today),
        "longest_streak": _longest_streak(active_dates),
        "activity": activity,
    }


async def get_deck_stats(user_id: str) -> list[dict]:
    db = get_db()
    decks = await db.decks.find(
        {"user_id": user_id, "is_archived": False},
    ).to_list(None)

    if not decks:
        return []

    deck_ids = [str(deck["_id"]) for deck in decks]
    cards = await db.cards.find({"deck_id": {"$in": deck_ids}}).to_list(None)
    card_ids = [str(card["_id"]) for card in cards]

    states = []
    if card_ids:
        states = await db.review_states.find(
            {"user_id": user_id, "card_id": {"$in": card_ids}},
        ).to_list(None)

    state_by_card = {state["card_id"]: state for state in states}
    cards_by_deck: dict[str, list[str]] = {deck_id: [] for deck_id in deck_ids}
    for card in cards:
        cards_by_deck[card["deck_id"]].append(str(card["_id"]))

    stats = []
    for deck in decks:
        deck_id = str(deck["_id"])
        deck_card_ids = cards_by_deck.get(deck_id, [])
        new, learning, mastered = _cards_by_category(deck_card_ids, state_by_card)
        stats.append({
            "deck_id": deck_id,
            "title": deck["title"],
            "total": len(deck_card_ids),
            "mastered": mastered,
            "learning": learning,
            "new": new,
        })

    return stats


async def get_review_history(user_id: str) -> list[dict]:
    now = datetime.now(timezone.utc)
    today = _today(now)
    start = today - timedelta(days=HISTORY_DAYS - 1)
    start_dt = datetime.combine(start, datetime.min.time(), tzinfo=timezone.utc)

    db = get_db()
    logs = await db.review_logs.find(
        {
            "user_id": user_id,
            "reviewed_at": {"$gte": start_dt},
        },
        {"reviewed_at": 1},
    ).to_list(None)

    counts: dict[str, int] = {}
    for log in logs:
        day = as_utc(log["reviewed_at"]).date().isoformat()
        counts[day] = counts.get(day, 0) + 1

    return [
        {"date": day.isoformat(), "reviews": counts.get(day.isoformat(), 0)}
        for day in _date_range(today, HISTORY_DAYS)
    ]


async def get_summary(user_id: str) -> dict:
    now = datetime.now(timezone.utc)
    today = _today(now)

    db = get_db()
    total_cards_reviewed = await db.review_logs.count_documents({"user_id": user_id})
    total_decks = await db.decks.count_documents({
        "user_id": user_id,
        "is_archived": False,
    })

    streak_docs = await db.study_streaks.find(
        {"user_id": user_id, "cards_reviewed": {"$gt": 0}},
        {"date": 1, "cards_reviewed": 1},
    ).to_list(None)
    active_dates = _active_streak_dates(streak_docs)

    return {
        "total_cards_reviewed": total_cards_reviewed,
        "total_decks": total_decks,
        "current_streak": _current_streak(active_dates, today),
    }
