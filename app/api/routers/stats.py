from fastapi import APIRouter, Depends

from core.dependencies import get_current_user
from schemas.stats import (
    DeckStatSchema,
    ReviewHistoryPointSchema,
    StatsSummarySchema,
    StreakStatsSchema,
)
from services import stats as stats_service

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("/streak", response_model=StreakStatsSchema)
async def get_streak_stats(current_user: dict = Depends(get_current_user)):
    return await stats_service.get_streak_stats(current_user["sub"])


@router.get("/decks", response_model=list[DeckStatSchema])
async def get_deck_stats(current_user: dict = Depends(get_current_user)):
    return await stats_service.get_deck_stats(current_user["sub"])


@router.get("/history", response_model=list[ReviewHistoryPointSchema])
async def get_review_history(current_user: dict = Depends(get_current_user)):
    return await stats_service.get_review_history(current_user["sub"])


@router.get("/summary", response_model=StatsSummarySchema)
async def get_summary(current_user: dict = Depends(get_current_user)):
    return await stats_service.get_summary(current_user["sub"])
