from fastapi import APIRouter, Depends

from core.dependencies import get_current_user
from services import stats as stats_service

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("/streak")
async def get_streak_stats(current_user: dict = Depends(get_current_user)):
    return await stats_service.get_streak_stats(current_user["sub"])


@router.get("/decks")
async def get_deck_stats(current_user: dict = Depends(get_current_user)):
    return await stats_service.get_deck_stats(current_user["sub"])


@router.get("/history")
async def get_review_history(current_user: dict = Depends(get_current_user)):
    return await stats_service.get_review_history(current_user["sub"])


@router.get("/summary")
async def get_summary(current_user: dict = Depends(get_current_user)):
    return await stats_service.get_summary(current_user["sub"])
