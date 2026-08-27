from fastapi import APIRouter, Depends, File, UploadFile
from services import upload as upload_service
from core.dependencies import get_current_user

router = APIRouter(prefix="/upload", tags=["upload"])


@router.post("/image")
async def upload_image(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    return await upload_service.upload_image(file, current_user["sub"])


@router.post("/pdf")
async def upload_pdf(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    return await upload_service.upload_pdf(file, current_user["sub"])
