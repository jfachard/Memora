from datetime import datetime, timezone

from core.timezone_utils import (
    as_utc,
    is_valid_timezone,
    local_date_iso,
    resolve_tz,
)


def test_resolve_tz_falls_back_on_invalid():
    assert resolve_tz(None).key == "UTC"
    assert resolve_tz("").key == "UTC"
    assert resolve_tz("Not/AZone").key == "UTC"
    assert resolve_tz("Europe/Paris").key == "Europe/Paris"


def test_as_utc_naive_and_aware():
    naive = datetime(2026, 6, 1, 12, 0, 0)
    aware = as_utc(naive)
    assert aware.tzinfo == timezone.utc
    assert as_utc(aware) == aware


def test_local_date_iso_respects_timezone():
    # 2026-01-01 02:00 UTC → still Dec 31 evening in New York
    now = datetime(2026, 1, 1, 2, 0, tzinfo=timezone.utc)
    assert local_date_iso(now, "UTC") == "2026-01-01"
    assert local_date_iso(now, "America/New_York") == "2025-12-31"


def test_is_valid_timezone():
    assert is_valid_timezone("UTC") is True
    assert is_valid_timezone("Europe/Paris") is True
    assert is_valid_timezone("Nope/Zone") is False
