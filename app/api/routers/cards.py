from fastapi import APIRouter, Depends, Query

from core.dependencies import get_current_user
from schemas.card import CardOutSchema, CreateCardSchema, UpdateCardSchema
from schemas.common import (
    CARDS_DEFAULT_LIMIT,
    CARDS_MAX_LIMIT,
    MessageSchema,
    PaginatedSchema,
)
from services import card as card_service

router = APIRouter(prefix="/decks/{deck_id}/cards", tags=["cards"])


@router.post("", response_model=CardOutSchema, response_model_by_alias=True)
async def create_card(
    deck_id: str,
    data: CreateCardSchema,
    current_user: dict = Depends(get_current_user),
):
    return await card_service.create_card(deck_id, data, current_user["sub"])


@router.get(
    "",
    response_model=PaginatedSchema[CardOutSchema],
    response_model_by_alias=True,
)
async def get_cards(
    deck_id: str,
    limit: int = Query(default=CARDS_DEFAULT_LIMIT, ge=1, le=CARDS_MAX_LIMIT),
    offset: int = Query(default=0, ge=0),
    current_user: dict = Depends(get_current_user),
):
    return await card_service.get_cards(
        deck_id,
        current_user["sub"],
        limit=limit,
        offset=offset,
    )


@router.get("/{card_id}", response_model=CardOutSchema, response_model_by_alias=True)
async def get_card(
    deck_id: str,
    card_id: str,
    current_user: dict = Depends(get_current_user),
):
    return await card_service.get_card(deck_id, card_id, current_user["sub"])


@router.patch("/{card_id}", response_model=CardOutSchema, response_model_by_alias=True)
async def update_card(
    deck_id: str,
    card_id: str,
    data: UpdateCardSchema,
    current_user: dict = Depends(get_current_user),
):
    return await card_service.update_card(
        deck_id,
        card_id,
        data,
        current_user["sub"],
    )


@router.delete("/{card_id}", response_model=MessageSchema)
async def delete_card(
    deck_id: str,
    card_id: str,
    current_user: dict = Depends(get_current_user),
):
    return await card_service.delete_card(deck_id, card_id, current_user["sub"])
