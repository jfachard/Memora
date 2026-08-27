import asyncio
import uuid
from urllib.parse import urlparse
from fastapi import HTTPException, UploadFile, status
import cloudinary
import cloudinary.uploader
from supabase import create_client, Client
from core.config import settings

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp"}

MAX_PDF_SIZE = 20 * 1024 * 1024  # 20MB
ALLOWED_PDF_CONTENT_TYPES = {"application/pdf", "application/x-pdf"}

_supabase: Client | None = None


def _detect_image_type(data: bytes) -> str | None:
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    return None


async def upload_image(file: UploadFile, user_id: str) -> dict:
    if not settings.cloudinary_url:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="CLOUDINARY_URL is not configured",
        )

    parsed = urlparse(settings.cloudinary_url)
    if parsed.scheme != "cloudinary" or not parsed.hostname or not parsed.username or not parsed.password:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="CLOUDINARY_URL is invalid",
        )

    # config(cloudinary_url=...) ne parse PAS l'URL — il faut passer les 3 champs
    cloudinary.config(
        cloud_name=parsed.hostname,
        api_key=parsed.username,
        api_secret=parsed.password,
        secure=True,
    )

    filename = (file.filename or "").lower()
    extension = filename[filename.rfind("."):] if "." in filename else ""

    if file.content_type not in ALLOWED_CONTENT_TYPES or extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Allowed: jpg, png, webp",
        )

    contents = await file.read(MAX_FILE_SIZE + 1)
    if not contents:
        raise HTTPException(status_code=400, detail="Empty file")
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File too large. Max size is 5MB",
        )

    if _detect_image_type(contents) is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Allowed: jpg, png, webp",
        )

    try:
        result = await asyncio.to_thread(
            cloudinary.uploader.upload,
            contents,
            folder="memora",
            resource_type="image",
        )
    except Exception as e:
        print(f"Cloudinary upload failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Image upload failed",
        )

    return {"url": result["secure_url"]}


def _get_supabase() -> Client:
    global _supabase
    if not settings.supabase_url or not settings.supabase_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="SUPABASE_URL / SUPABASE_KEY is not configured",
        )
    if _supabase is None:
        _supabase = create_client(settings.supabase_url, settings.supabase_key)
    return _supabase


def _upload_pdf_bytes(contents: bytes, path: str) -> str:
    client = _get_supabase()
    bucket = client.storage.from_(settings.supabase_bucket)
    bucket.upload(
        path=path,
        file=contents,
        file_options={
            "content-type": "application/pdf",
            "upsert": "true",
        },
    )
    return client.storage.from_(settings.supabase_bucket).get_public_url(path).rstrip("?")


async def upload_pdf(file: UploadFile, user_id: str) -> dict:
    _get_supabase()

    filename = (file.filename or "").lower()
    extension = filename[filename.rfind("."):] if "." in filename else ""
    content_type = (file.content_type or "").lower()

    if extension != ".pdf" or (
        content_type and content_type not in ALLOWED_PDF_CONTENT_TYPES | {"application/octet-stream"}
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Allowed: pdf",
        )

    contents = await file.read(MAX_PDF_SIZE + 1)
    if not contents:
        raise HTTPException(status_code=400, detail="Empty file")
    if len(contents) > MAX_PDF_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File too large. Max size is 20MB",
        )
    if not contents.startswith(b"%PDF"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Allowed: pdf",
        )

    path = f"{user_id}/{uuid.uuid4()}.pdf"
    try:
        url = await asyncio.to_thread(_upload_pdf_bytes, contents, path)
    except HTTPException:
        raise
    except Exception as e:
        print(f"Supabase upload failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="PDF upload failed",
        )

    return {"url": url}
