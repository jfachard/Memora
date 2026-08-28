from fastapi import APIRouter, Depends

from core.dependencies import get_current_user
from schemas.review import GradeCardSchema
from services import review as review_service

router = APIRouter(prefix="/review", tags=["review"])


@router.get("/due")
async def get_due_cards(
    deck_id: str | None = None,
    current_user: dict = Depends(get_current_user),
):
    return await review_service.get_due_cards(current_user["sub"], deck_id)


@router.post("/{card_id}/grade")
async def grade_card(
    card_id: str,
    data: GradeCardSchema,
    current_user: dict = Depends(get_current_user),
):
    return await review_service.grade_card(card_id, data.grade, current_user["sub"])
