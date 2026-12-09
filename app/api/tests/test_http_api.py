from datetime import datetime, timezone
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from core.security import create_access_token
from main import app

NOW = datetime(2026, 8, 28, 14, 30, tzinfo=timezone.utc)
USER_ID = "507f1f77bcf86cd799439011"


def _auth_header(version: int = 0) -> dict[str, str]:
    return {"Authorization": f"Bearer {create_access_token(USER_ID, version)}"}


def test_root_http():
    client = TestClient(app)
    res = client.get("/")
    assert res.status_code == 200
    assert "Memora" in res.json()["message"]


def test_login_http_shape():
    client = TestClient(app)
    with patch(
        "routers.auth.auth_service.login",
        new=AsyncMock(
            return_value={
                "access_token": "access",
                "refresh_token": "refresh",
            }
        ),
    ), patch("routers.auth.enforce_auth_rate_limit"):
        res = client.post(
            "/auth/login",
            json={"email": "user@example.com", "password": "password1"},
        )
    assert res.status_code == 200
    assert res.json() == {
        "access_token": "access",
        "refresh_token": "refresh",
    }


def test_dashboard_http_shape():
    payload = {
        "decks": [
            {
                "_id": "deck1",
                "user_id": USER_ID,
                "title": "Biology",
                "categories": ["science"],
                "tags": [],
                "source_pdf_url": None,
                "is_archived": False,
                "created_at": NOW,
                "updated_at": NOW,
                "due_count": 2,
                "total": 10,
                "mastered": 3,
                "learning": 5,
                "new": 2,
                "mastery_pct": 30,
            }
        ],
        "summary": {
            "total_cards_reviewed": 12,
            "total_decks": 1,
            "current_streak": 3,
        },
        "total_due": 2,
        "focus_deck_id": "deck1",
    }

    client = TestClient(app)
    with patch(
        "routers.dashboard.dashboard_service.get_dashboard",
        new=AsyncMock(return_value=payload),
    ), patch(
        "core.dependencies.get_db",
    ) as get_db:
        db = get_db.return_value
        db.users.find_one = AsyncMock(return_value={"token_version": 0})
        res = client.get("/dashboard", headers=_auth_header())

    assert res.status_code == 200
    body = res.json()
    assert body["total_due"] == 2
    assert body["focus_deck_id"] == "deck1"
    assert body["decks"][0]["_id"] == "deck1"
    assert body["decks"][0]["due_count"] == 2


def test_grade_http_shape():
    client = TestClient(app)
    with patch(
        "routers.review.review_service.grade_card",
        new=AsyncMock(
            return_value={
                "card_id": "card1",
                "ease_factor": 2.5,
                "interval": 3,
                "repetitions": 1,
                "next_review_at": NOW,
                "last_grade": 2,
            }
        ),
    ), patch("core.dependencies.get_db") as get_db:
        db = get_db.return_value
        db.users.find_one = AsyncMock(return_value={"token_version": 0})
        res = client.post(
            "/review/card1/grade",
            headers=_auth_header(),
            json={"grade": 2},
        )

    assert res.status_code == 200
    assert res.json()["interval"] == 3


def test_cards_list_returns_paginated_shape():
    client = TestClient(app)
    with patch(
        "routers.cards.card_service.get_cards",
        new=AsyncMock(
            return_value={
                "items": [
                    {
                        "_id": "card1",
                        "deck_id": "deck1",
                        "front_text": "q",
                        "back_text": "a",
                        "front_image_url": None,
                        "back_image_url": None,
                        "created_at": NOW,
                        "updated_at": NOW,
                    }
                ],
                "total": 1,
                "limit": 200,
                "offset": 0,
                "has_more": False,
            }
        ),
    ), patch("core.dependencies.get_db") as get_db:
        db = get_db.return_value
        db.users.find_one = AsyncMock(return_value={"token_version": 0})
        res = client.get("/decks/deck1/cards", headers=_auth_header())

    assert res.status_code == 200
    body = res.json()
    assert body["total"] == 1
    assert body["items"][0]["_id"] == "card1"
