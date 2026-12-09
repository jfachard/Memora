import asyncio
from datetime import datetime, timedelta, timezone
from unittest.mock import AsyncMock, MagicMock, patch
from bson import ObjectId
from pydantic import ValidationError
import pytest

from schemas.review import GradeCardSchema
from services.review import (
    DEFAULT_EASE_FACTOR,
    get_due_cards,
    grade_card,
    is_due,
    start_of_next_day,
    streak_date,
)

NOW = datetime(2026, 8, 28, 14, 30, tzinfo=timezone.utc)
USER_ID = "user-1"
DECK_OID = ObjectId()
CARD_OID = ObjectId()
DECK_ID = str(DECK_OID)
CARD_ID = str(CARD_OID)


def test_grade_schema_accepts_0_to_3():
    for grade in (0, 1, 2, 3):
        assert GradeCardSchema(grade=grade).grade == grade


def test_grade_schema_rejects_out_of_range():
    for grade in (-1, 4):
        with pytest.raises(ValidationError):
            GradeCardSchema(grade=grade)


def test_new_card_without_state_is_due():
    assert is_due(None, NOW) is True


def test_card_scheduled_in_the_future_today_is_not_due_yet():
    later_today = NOW.replace(hour=23)
    assert is_due(later_today, NOW) is False


def test_card_scheduled_now_or_past_is_due():
    assert is_due(NOW, NOW) is True
    assert is_due(NOW - timedelta(minutes=5), NOW) is True


def test_card_scheduled_in_ten_minutes_is_not_due_yet():
    assert is_due(NOW + timedelta(minutes=10), NOW) is False


def test_card_scheduled_tomorrow_is_not_due():
    tomorrow = start_of_next_day(NOW)
    assert is_due(tomorrow, NOW) is False


def test_naive_datetime_is_treated_as_utc():
    naive = datetime(2026, 8, 28, 12, 0)  # before NOW (14:30)
    assert is_due(naive, NOW) is True


def test_streak_date_is_utc_iso():
    assert streak_date(NOW) == "2026-08-28"


def _db_mock() -> MagicMock:
    db = MagicMock()
    db.decks.find.return_value.to_list = AsyncMock(return_value=[])
    db.cards.find.return_value.to_list = AsyncMock(return_value=[])
    db.review_states.find.return_value.to_list = AsyncMock(return_value=[])
    db.cards.find_one = AsyncMock(return_value=None)
    db.decks.find_one = AsyncMock(return_value=None)
    db.review_states.find_one = AsyncMock(return_value=None)
    db.review_states.insert_one = AsyncMock(return_value=MagicMock(inserted_id=ObjectId()))
    db.review_states.update_one = AsyncMock()
    db.review_logs.insert_one = AsyncMock()
    db.study_streaks.update_one = AsyncMock()
    return db


class FrozenDateTime(datetime):
    @classmethod
    def now(cls, tz=None):
        return NOW


def test_due_includes_new_cards_and_excludes_future():
    db = _db_mock()
    new_card = {
        "_id": CARD_OID,
        "deck_id": DECK_ID,
        "front_text": "q",
        "back_text": "a",
    }
    later_card_id = ObjectId()
    later_card = {
        "_id": later_card_id,
        "deck_id": DECK_ID,
        "front_text": "later",
        "back_text": "no",
    }
    db.decks.find.return_value.to_list = AsyncMock(return_value=[{"_id": DECK_OID}])
    db.cards.find.return_value.to_list = AsyncMock(return_value=[new_card, later_card])
    db.review_states.find.return_value.to_list = AsyncMock(return_value=[{
        "card_id": str(later_card_id),
        "user_id": USER_ID,
        "next_review_at": NOW + timedelta(days=3),
    }])

    async def run():
        with patch("services.review.get_db", return_value=db), \
             patch("services.review.datetime", FrozenDateTime):
            return await get_due_cards(USER_ID)

    due = asyncio.run(run())
    assert due["total"] == 1
    assert len(due["items"]) == 1
    assert due["items"][0]["_id"] == CARD_ID
    assert due["items"][0]["review_state"] is None
    assert due["has_more"] is False


def test_grade_first_review_creates_state_log_and_streak():
    db = _db_mock()
    db.cards.find_one = AsyncMock(return_value={
        "_id": CARD_OID,
        "deck_id": DECK_ID,
        "front_text": "q",
        "back_text": "a",
    })
    db.decks.find_one = AsyncMock(return_value={"_id": DECK_OID, "user_id": USER_ID})
    db.review_states.find_one = AsyncMock(return_value=None)

    async def run():
        with patch("services.review.get_db", return_value=db), \
             patch("services.review.get_user_timezone", new=AsyncMock(return_value="UTC")), \
             patch("services.review.datetime", FrozenDateTime):
            return await grade_card(CARD_ID, 2, USER_ID)

    result = asyncio.run(run())

    assert result["interval"] == 3  # new card Good: max(1, round(1 * 2.5))
    assert result["repetitions"] == 1
    assert result["ease_factor"] == DEFAULT_EASE_FACTOR
    assert result["next_review_at"] == NOW + timedelta(days=3)

    db.review_states.insert_one.assert_awaited_once()
    inserted = db.review_states.insert_one.call_args.args[0]
    assert inserted["card_id"] == CARD_ID
    assert inserted["user_id"] == USER_ID
    assert inserted["deck_id"] == DECK_ID
    assert inserted["interval"] == 3

    db.review_logs.insert_one.assert_awaited_once()
    log = db.review_logs.insert_one.call_args.args[0]
    assert log["grade"] == 2
    assert log["interval_before"] == 0
    assert log["interval_after"] == 3

    db.study_streaks.update_one.assert_awaited_once()
    filter_, update, kwargs = (
        db.study_streaks.update_one.call_args.args[0],
        db.study_streaks.update_one.call_args.args[1],
        db.study_streaks.update_one.call_args.kwargs,
    )
    assert filter_ == {"user_id": USER_ID, "date": "2026-08-28"}
    assert update["$inc"]["cards_reviewed"] == 1
    assert kwargs["upsert"] is True


def test_grade_existing_state_updates_instead_of_insert():
    db = _db_mock()
    db.cards.find_one = AsyncMock(return_value={
        "_id": CARD_OID,
        "deck_id": DECK_ID,
    })
    db.decks.find_one = AsyncMock(return_value={"_id": DECK_OID, "user_id": USER_ID})
    db.review_states.find_one = AsyncMock(return_value={
        "_id": ObjectId(),
        "card_id": CARD_ID,
        "user_id": USER_ID,
        "ease_factor": 2.5,
        "interval": 10,
        "repetitions": 3,
    })

    async def run():
        with patch("services.review.get_db", return_value=db), \
             patch("services.review.get_user_timezone", new=AsyncMock(return_value="UTC")), \
             patch("services.review.datetime", FrozenDateTime):
            return await grade_card(CARD_ID, 2, USER_ID)

    result = asyncio.run(run())
    assert result["interval"] == 25
    db.review_states.insert_one.assert_not_called()
    db.review_states.update_one.assert_awaited_once()
