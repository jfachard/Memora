from datetime import datetime, timezone
from unittest.mock import AsyncMock, patch

from tests.helpers import NOW, USER_ID

DECK = {
    "_id": "deck1",
    "user_id": USER_ID,
    "title": "Biology",
    "categories": ["science"],
    "tags": ["cell"],
    "source_pdf_url": None,
    "is_archived": False,
    "created_at": NOW,
    "updated_at": NOW,
}


def test_create_deck_http(client, auth_header, patch_current_user):
    patch_current_user()
    with patch(
        "routers.decks.deck_service.create_deck",
        new=AsyncMock(return_value=DECK),
    ):
        res = client.post(
            "/decks",
            headers=auth_header,
            json={"title": "Biology", "categories": ["science"], "tags": ["cell"]},
        )

    assert res.status_code == 200
    body = res.json()
    assert body["_id"] == "deck1"
    assert body["title"] == "Biology"
    assert body["categories"] == ["science"]


def test_list_decks_http(client, auth_header, patch_current_user):
    patch_current_user()
    with patch(
        "routers.decks.deck_service.get_decks",
        new=AsyncMock(return_value=[DECK]),
    ):
        res = client.get("/decks", headers=auth_header)

    assert res.status_code == 200
    assert res.json()[0]["_id"] == "deck1"


def test_get_deck_http(client, auth_header, patch_current_user):
    patch_current_user()
    with patch(
        "routers.decks.deck_service.get_deck",
        new=AsyncMock(return_value=DECK),
    ):
        res = client.get("/decks/deck1", headers=auth_header)

    assert res.status_code == 200
    assert res.json()["title"] == "Biology"


def test_update_deck_http(client, auth_header, patch_current_user):
    patch_current_user()
    updated = {**DECK, "title": "Chemistry"}
    with patch(
        "routers.decks.deck_service.update_deck",
        new=AsyncMock(return_value=updated),
    ):
        res = client.patch(
            "/decks/deck1",
            headers=auth_header,
            json={"title": "Chemistry"},
        )

    assert res.status_code == 200
    assert res.json()["title"] == "Chemistry"


def test_delete_deck_http(client, auth_header, patch_current_user):
    patch_current_user()
    with patch(
        "routers.decks.deck_service.delete_deck",
        new=AsyncMock(return_value={"message": "Deck deleted"}),
    ):
        res = client.delete("/decks/deck1", headers=auth_header)

    assert res.status_code == 200
    assert "deleted" in res.json()["message"].lower()


def test_archive_deck_http(client, auth_header, patch_current_user):
    patch_current_user()
    archived = {**DECK, "is_archived": True}
    with patch(
        "routers.decks.deck_service.toggle_archive",
        new=AsyncMock(return_value=archived),
    ):
        res = client.patch("/decks/deck1/archive", headers=auth_header)

    assert res.status_code == 200
    assert res.json()["is_archived"] is True


def test_decks_require_auth(client):
    res = client.get("/decks")
    assert res.status_code == 401
