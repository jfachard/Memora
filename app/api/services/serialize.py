from copy import deepcopy
from datetime import datetime
from typing import Any


def stringify_id(value: Any) -> str:
    return str(value)


def normalize_deck_doc(deck: dict) -> dict:
    out = deepcopy(deck)
    if "_id" in out:
        out["_id"] = stringify_id(out["_id"])

    categories = out.get("categories")
    if not categories:
        legacy = out.pop("category", None)
        out["categories"] = [legacy] if isinstance(legacy, str) and legacy else ["other"]
    else:
        out.pop("category", None)
        if isinstance(categories, str):
            out["categories"] = [categories]

    out.setdefault("tags", [])
    out.setdefault("source_pdf_url", None)
    out.setdefault("is_archived", False)
    return out


def normalize_card_doc(card: dict) -> dict:
    out = deepcopy(card)
    if "_id" in out:
        out["_id"] = stringify_id(out["_id"])
    out.setdefault("front_image_url", None)
    out.setdefault("back_image_url", None)
    return out


def normalize_review_state_doc(state: dict | None) -> dict | None:
    if state is None:
        return None
    out = deepcopy(state)
    if "_id" in out:
        out["_id"] = stringify_id(out["_id"])
    return out


def page_dict(items: list, total: int, limit: int, offset: int) -> dict:
    return {
        "items": items,
        "total": total,
        "limit": limit,
        "offset": offset,
        "has_more": offset + len(items) < total,
    }


def ensure_datetime(value: Any) -> datetime | None:
    if value is None or isinstance(value, datetime):
        return value
    if isinstance(value, str):
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    return value
