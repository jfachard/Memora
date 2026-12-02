from datetime import datetime, timedelta, timezone

import pytest

from services.sm2 import AGAIN_DELAY, MIN_EASE_FACTOR, compute_sm2

NOW = datetime(2026, 8, 28, 12, 0, tzinfo=timezone.utc)


def test_again_requeues_in_ten_minutes_and_resets_repetitions():
    result = compute_sm2(2.5, 12, 4, 0, now=NOW)

    assert result.interval == 0
    assert result.repetitions == 0
    assert result.ease_factor == 2.5
    assert result.next_review_at == NOW + AGAIN_DELAY
    assert AGAIN_DELAY == timedelta(minutes=10)


def test_hard_on_learning_card_schedules_one_day():
    result = compute_sm2(2.5, 0, 0, 1, now=NOW)

    assert result.interval == 1
    assert result.repetitions == 0
    assert result.ease_factor == pytest.approx(2.35)
    assert result.next_review_at == NOW + timedelta(days=1)


def test_hard_on_review_keeps_interval_and_decreases_ease():
    result = compute_sm2(2.5, 12, 4, 1, now=NOW)

    assert result.interval == 12
    assert result.repetitions == 4
    assert result.ease_factor == pytest.approx(2.35)
    assert result.next_review_at == NOW + timedelta(days=12)


def test_good_multiplies_interval_by_ease_factor():
    result = compute_sm2(2.5, 10, 3, 2, now=NOW)

    assert result.interval == 25
    assert result.repetitions == 4
    assert result.ease_factor == 2.5
    assert result.next_review_at == NOW + timedelta(days=25)


def test_easy_multiplies_interval_by_ease_factor_and_bonus():
    result = compute_sm2(2.5, 10, 3, 3, now=NOW)

    assert result.interval == 33
    assert result.repetitions == 4
    assert result.ease_factor == 2.5
    assert result.next_review_at == NOW + timedelta(days=33)


def test_ease_factor_never_below_minimum():
    result = compute_sm2(MIN_EASE_FACTOR, 8, 2, 1, now=NOW)

    assert result.ease_factor == MIN_EASE_FACTOR
    assert result.interval == 8


def test_new_card_good_uses_interval_of_one():
    result = compute_sm2(2.5, 0, 0, 2, now=NOW)

    assert result.interval == 3
    assert result.repetitions == 1


def test_invalid_grade_raises():
    with pytest.raises(ValueError, match="grade must be 0-3"):
        compute_sm2(2.5, 1, 0, 4, now=NOW)
