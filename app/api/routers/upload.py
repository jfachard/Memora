from fastapi import APIRouter, Depends, File, Request, UploadFile

from core.dependencies import get_current_user
from core.rate_limit import enforce_upload_rate_limit
from schemas.common import UploadUrlSchema
from services import upload as upload_service

router = APIRouter(prefix="/upload", tags=["upload"])


@router.post("/image", response_model=UploadUrlSchema)
async def upload_image(
    request: Request,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    enforce_upload_rate_limit(request)
    return await upload_service.upload_image(file, current_user["sub"])


@router.post("/pdf", response_model=UploadUrlSchema)
async def upload_pdf(
    request: Request,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    enforce_upload_rate_limit(request)
    return await upload_service.upload_pdf(file, current_user["sub"])
