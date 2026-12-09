from datetime import date, datetime, timedelta, timezone
from unittest.mock import AsyncMock, MagicMock, patch

import asyncio
from bson import ObjectId

from services.stats import (
    _cards_by_category,
    _current_streak,
    _longest_streak,
    get_deck_stats,
    get_review_history,
    get_streak_stats,
    get_summary,
)

NOW = datetime(2026, 8, 28, 14, 30, tzinfo=timezone.utc)
USER_ID = "user-1"
DECK_OID = ObjectId()
CARD_NEW = str(ObjectId())
CARD_LEARNING = str(ObjectId())
CARD_MASTERED = str(ObjectId())


def test_current_streak_counts_today():
    today = date(2026, 8, 28)
    active = {"2026-08-28", "2026-08-27", "2026-08-26"}
    assert _current_streak(active, today) == 3


def test_current_streak_uses_yesterday_when_today_empty():
    today = date(2026, 8, 28)
    active = {"2026-08-27", "2026-08-26"}
    assert _current_streak(active, today) == 2


def test_current_streak_zero_when_gap():
    today = date(2026, 8, 28)
    active = {"2026-08-25"}
    assert _current_streak(active, today) == 0


def test_longest_streak_finds_max_run():
    active = {"2026-08-01", "2026-08-02", "2026-08-05", "2026-08-06", "2026-08-07"}
    assert _longest_streak(active) == 3


def test_cards_by_category():
    states = {
        CARD_LEARNING: {"interval": 10},
        CARD_MASTERED: {"interval": 21},
    }
    new, learning, mastered = _cards_by_category(
        [CARD_NEW, CARD_LEARNING, CARD_MASTERED],
        states,
    )
    assert new == 1
    assert learning == 1
    assert mastered == 1


def _db_mock() -> MagicMock:
    db = MagicMock()
    db.study_streaks.find.return_value.to_list = AsyncMock(return_value=[])
    db.decks.find.return_value.to_list = AsyncMock(return_value=[])
    db.decks.count_documents = AsyncMock(return_value=0)
    db.cards.find.return_value.to_list = AsyncMock(return_value=[])
    db.review_states.find.return_value.to_list = AsyncMock(return_value=[])
    db.review_logs.find.return_value.to_list = AsyncMock(return_value=[])
    db.review_logs.count_documents = AsyncMock(return_value=0)
    return db


class FrozenDateTime(datetime):
    @classmethod
    def now(cls, tz=None):
        return NOW


def test_get_streak_stats_shape():
    db = _db_mock()
    streak_rows = [
        {"date": "2026-08-28", "cards_reviewed": 4},
        {"date": "2026-08-27", "cards_reviewed": 2},
    ]
    all_find = MagicMock()
    all_find.to_list = AsyncMock(return_value=streak_rows)
    heatmap_find = MagicMock()
    heatmap_find.to_list = AsyncMock(return_value=streak_rows)
    db.study_streaks.find.side_effect = [all_find, heatmap_find]

    async def run():
        with patch("services.stats.get_db", return_value=db), patch(
            "services.stats.get_user_timezone",
            new=AsyncMock(return_value="UTC"),
        ), patch(
            "services.stats.datetime",
            FrozenDateTime,
        ):
            return await get_streak_stats(USER_ID)

    result = asyncio.run(run())

    assert result["current_streak"] == 2
    assert result["longest_streak"] == 2
    assert len(result["activity"]) == 365
    assert result["activity"][-1] == {"date": "2026-08-28", "cards_reviewed": 4}
    assert result["activity"][-2] == {"date": "2026-08-27", "cards_reviewed": 2}


def test_get_deck_stats_groups_cards():
    db = _db_mock()
    db.decks.find.return_value.to_list = AsyncMock(
        return_value=[{"_id": DECK_OID, "title": "Bio"}],
    )
    db.cards.find.return_value.to_list = AsyncMock(
        return_value=[
            {"_id": ObjectId(CARD_NEW), "deck_id": str(DECK_OID)},
            {"_id": ObjectId(CARD_LEARNING), "deck_id": str(DECK_OID)},
            {"_id": ObjectId(CARD_MASTERED), "deck_id": str(DECK_OID)},
        ],
    )
    db.review_states.find.return_value.to_list = AsyncMock(
        return_value=[
            {"card_id": CARD_LEARNING, "interval": 5},
            {"card_id": CARD_MASTERED, "interval": 30},
        ],
    )

    async def run():
        with patch("services.stats.get_db", return_value=db):
            return await get_deck_stats(USER_ID)

    result = asyncio.run(run())

    assert result == [{
        "deck_id": str(DECK_OID),
        "title": "Bio",
        "total": 3,
        "new": 1,
        "learning": 1,
        "mastered": 1,
    }]


def test_get_review_history_counts_by_day():
    db = _db_mock()
    db.review_logs.find.return_value.to_list = AsyncMock(
        return_value=[
            {"reviewed_at": datetime(2026, 8, 28, 10, 0, tzinfo=timezone.utc)},
            {"reviewed_at": datetime(2026, 8, 28, 11, 0, tzinfo=timezone.utc)},
            {"reviewed_at": datetime(2026, 8, 27, 9, 0, tzinfo=timezone.utc)},
        ],
    )

    async def run():
        with patch("services.stats.get_db", return_value=db), patch(
            "services.stats.get_user_timezone",
            new=AsyncMock(return_value="UTC"),
        ), patch(
            "services.stats.datetime",
            FrozenDateTime,
        ):
            return await get_review_history(USER_ID)

    result = asyncio.run(run())

    assert len(result) == 90
    assert result[-1] == {"date": "2026-08-28", "reviews": 2}
    assert result[-2] == {"date": "2026-08-27", "reviews": 1}


def test_get_summary_aggregates_counts():
    db = _db_mock()
    db.review_logs.count_documents = AsyncMock(return_value=42)
    db.decks.count_documents = AsyncMock(return_value=3)
    db.study_streaks.find.return_value.to_list = AsyncMock(
        return_value=[
            {"date": "2026-08-28", "cards_reviewed": 1},
            {"date": "2026-08-27", "cards_reviewed": 2},
        ],
    )

    async def run():
        with patch("services.stats.get_db", return_value=db), patch(
            "services.stats.get_user_timezone",
            new=AsyncMock(return_value="UTC"),
        ), patch(
            "services.stats.datetime",
            FrozenDateTime,
        ):
            return await get_summary(USER_ID)

    result = asyncio.run(run())

    assert result == {
        "total_cards_reviewed": 42,
        "total_decks": 3,
        "current_streak": 2,
    }
