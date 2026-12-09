from fastapi import APIRouter, Depends

from core.dependencies import get_current_user
from schemas.common import MessageSchema
from schemas.deck import CreateDeckSchema, DeckOutSchema, UpdateDeckSchema
from services import deck as deck_service

router = APIRouter(prefix="/decks", tags=["decks"])


@router.post("", response_model=DeckOutSchema, response_model_by_alias=True)
async def create_deck(
    data: CreateDeckSchema,
    current_user: dict = Depends(get_current_user),
):
    return await deck_service.create_deck(data, current_user["sub"])


@router.get("", response_model=list[DeckOutSchema], response_model_by_alias=True)
async def get_decks(
    archived: bool = False,
    current_user: dict = Depends(get_current_user),
):
    return await deck_service.get_decks(current_user["sub"], archived)


@router.get("/{deck_id}", response_model=DeckOutSchema, response_model_by_alias=True)
async def get_deck(
    deck_id: str,
    current_user: dict = Depends(get_current_user),
):
    return await deck_service.get_deck(deck_id, current_user["sub"])


@router.patch("/{deck_id}", response_model=DeckOutSchema, response_model_by_alias=True)
async def update_deck(
    deck_id: str,
    data: UpdateDeckSchema,
    current_user: dict = Depends(get_current_user),
):
    return await deck_service.update_deck(deck_id, data, current_user["sub"])


@router.delete("/{deck_id}", response_model=MessageSchema)
async def delete_deck(
    deck_id: str,
    current_user: dict = Depends(get_current_user),
):
    return await deck_service.delete_deck(deck_id, current_user["sub"])


@router.patch(
    "/{deck_id}/archive",
    response_model=DeckOutSchema,
    response_model_by_alias=True,
)
async def toggle_archive(
    deck_id: str,
    current_user: dict = Depends(get_current_user),
):
    return await deck_service.toggle_archive(deck_id, current_user["sub"])
