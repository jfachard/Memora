from fastapi import APIRouter, Depends
from schemas.card import CreateCardSchema, UpdateCardSchema
from services import card as card_service
from core.dependencies import get_current_user

router = APIRouter(prefix="/decks/{deck_id}/cards", tags=["cards"])


@router.post("/")
async def create_card(
    deck_id: str,
    data: CreateCardSchema,
    current_user: dict = Depends(get_current_user),
):
    return await card_service.create_card(deck_id, data, current_user["sub"])


@router.get("/")
async def get_cards(
    deck_id: str,
    current_user: dict = Depends(get_current_user),
):
    return await card_service.get_cards(deck_id, current_user["sub"])


@router.get("/{card_id}")
async def get_card(
    deck_id: str,
    card_id: str,
    current_user: dict = Depends(get_current_user),
):
    return await card_service.get_card(deck_id, card_id, current_user["sub"])


@router.patch("/{card_id}")
async def update_card(
    deck_id: str,
    card_id: str,
    data: UpdateCardSchema,
    current_user: dict = Depends(get_current_user),
):
    return await card_service.update_card(deck_id, card_id, data, current_user["sub"])


@router.delete("/{card_id}")
async def delete_card(
    deck_id: str,
    card_id: str,
    current_user: dict = Depends(get_current_user),
):
    return await card_service.delete_card(deck_id, card_id, current_user["sub"])