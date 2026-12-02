from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

MIN_EASE_FACTOR = 1.3
HARD_PENALTY = 0.15
EASY_BONUS = 1.3
AGAIN_DELAY = timedelta(minutes=10)


@dataclass(frozen=True)
class SM2Result:
    ease_factor: float
    interval: int
    repetitions: int
    next_review_at: datetime


def compute_sm2(
    ease_factor: float,
    interval: int,
    repetitions: int,
    grade: int,
    now: datetime | None = None,
) -> SM2Result:
    if grade not in (0, 1, 2, 3):
        raise ValueError("grade must be 0-3")

    if now is None:
        now = datetime.now(timezone.utc)

    if grade == 0:
        # Failed recall → short requeue (learning), reset streak of successes
        return SM2Result(
            ease_factor=max(MIN_EASE_FACTOR, ease_factor),
            interval=0,
            repetitions=0,
            next_review_at=now + AGAIN_DELAY,
        )

    if grade == 1:
        # Hard: lower ease; learning cards graduate to 1 day, reviews keep interval
        ease_factor = max(MIN_EASE_FACTOR, ease_factor - HARD_PENALTY)
        if interval <= 0:
            interval = 1
        return SM2Result(
            ease_factor=ease_factor,
            interval=interval,
            repetitions=repetitions,
            next_review_at=now + timedelta(days=interval),
        )

    if grade == 2:
        interval = _next_interval(interval, ease_factor)
        repetitions += 1
    else:
        interval = _next_interval(interval, ease_factor * EASY_BONUS)
        repetitions += 1

    ease_factor = max(MIN_EASE_FACTOR, ease_factor)

    return SM2Result(
        ease_factor=ease_factor,
        interval=interval,
        repetitions=repetitions,
        next_review_at=now + timedelta(days=interval),
    )


def _next_interval(interval: int, multiplier: float) -> int:
    base = interval if interval > 0 else 1
    return max(1, int(base * multiplier + 0.5))
