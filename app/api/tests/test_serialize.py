from datetime import datetime, timezone

from bson import ObjectId

from services.serialize import (
    ensure_datetime,
    normalize_card_doc,
    normalize_deck_doc,
    normalize_review_state_doc,
    page_dict,
    stringify_id,
)


def test_stringify_id():
    oid = ObjectId()
    assert stringify_id(oid) == str(oid)
    assert stringify_id("abc") == "abc"


def test_normalize_deck_doc_stringifies_id_and_legacy_category():
    oid = ObjectId()
    out = normalize_deck_doc({"_id": oid, "category": "science", "title": "Bio"})
    assert out["_id"] == str(oid)
    assert out["categories"] == ["science"]
    assert "category" not in out
    assert out["tags"] == []
    assert out["is_archived"] is False


def test_normalize_deck_doc_wraps_string_categories():
    out = normalize_deck_doc({"_id": "d1", "categories": "history"})
    assert out["categories"] == ["history"]


def test_normalize_card_doc_defaults_images():
    oid = ObjectId()
    out = normalize_card_doc({"_id": oid, "front_text": "q", "back_text": "a"})
    assert out["_id"] == str(oid)
    assert out["front_image_url"] is None
    assert out["back_image_url"] is None


def test_normalize_review_state_doc_none_passthrough():
    assert normalize_review_state_doc(None) is None
    oid = ObjectId()
    out = normalize_review_state_doc({"_id": oid, "card_id": "c1"})
    assert out["_id"] == str(oid)


def test_page_dict_has_more():
    page = page_dict([1, 2], total=5, limit=2, offset=0)
    assert page == {
        "items": [1, 2],
        "total": 5,
        "limit": 2,
        "offset": 0,
        "has_more": True,
    }


def test_ensure_datetime():
    now = datetime(2026, 1, 1, tzinfo=timezone.utc)
    assert ensure_datetime(None) is None
    assert ensure_datetime(now) is now
    assert ensure_datetime("2026-01-01T00:00:00Z") == datetime(
        2026, 1, 1, tzinfo=timezone.utc
    )
