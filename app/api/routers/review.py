from fastapi import APIRouter, Depends, Query

from core.dependencies import get_current_user
from schemas.common import (
    DUE_DEFAULT_LIMIT,
    DUE_MAX_LIMIT,
    PaginatedSchema,
)
from schemas.review import (
    DueCardOutSchema,
    DueSummarySchema,
    GradeCardSchema,
    GradeResultSchema,
)
from services import review as review_service

router = APIRouter(prefix="/review", tags=["review"])


@router.get(
    "/due",
    response_model=PaginatedSchema[DueCardOutSchema],
    response_model_by_alias=True,
)
async def get_due_cards(
    deck_id: str | None = None,
    limit: int = Query(default=DUE_DEFAULT_LIMIT, ge=1, le=DUE_MAX_LIMIT),
    offset: int = Query(default=0, ge=0),
    current_user: dict = Depends(get_current_user),
):
    return await review_service.get_due_cards(
        current_user["sub"],
        deck_id,
        limit=limit,
        offset=offset,
    )


@router.get("/due-summary", response_model=DueSummarySchema)
async def get_due_summary(
    deck_id: str | None = None,
    current_user: dict = Depends(get_current_user),
):
    return await review_service.get_due_summary(current_user["sub"], deck_id)


@router.post("/{card_id}/grade", response_model=GradeResultSchema)
async def grade_card(
    card_id: str,
    data: GradeCardSchema,
    current_user: dict = Depends(get_current_user),
):
    return await review_service.grade_card(card_id, data.grade, current_user["sub"])
