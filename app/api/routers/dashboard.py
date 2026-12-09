from fastapi import APIRouter, Depends

from core.dependencies import get_current_user
from schemas.dashboard import DashboardSchema
from services import dashboard as dashboard_service

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardSchema, response_model_by_alias=True)
async def get_dashboard(
    archived: bool = False,
    current_user: dict = Depends(get_current_user),
):
    return await dashboard_service.get_dashboard(current_user["sub"], archived)
