from fastapi import APIRouter, Depends

from core.dependencies import get_current_user
from schemas.common import MessageSchema
from schemas.user import (
    ChangePasswordSchema,
    DeleteAccountSchema,
    LoginSchema,
    RefreshSchema,
    RegisterSchema,
    TokenSchema,
    UserPublicSchema,
)
from services import auth as auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenSchema)
async def register(data: RegisterSchema):
    return await auth_service.register(data)


@router.post("/login", response_model=TokenSchema)
async def login(data: LoginSchema):
    return await auth_service.login(data)


@router.post("/refresh", response_model=TokenSchema)
async def refresh(data: RefreshSchema):
    return await auth_service.refresh(data.refresh_token)


@router.post("/logout", response_model=MessageSchema)
async def logout(current_user: dict = Depends(get_current_user)):
    return await auth_service.logout(current_user["sub"])


@router.get("/me", response_model=UserPublicSchema)
async def me(current_user: dict = Depends(get_current_user)):
    return await auth_service.get_me(current_user["sub"])


@router.post("/change-password", response_model=MessageSchema)
async def change_password(
    data: ChangePasswordSchema,
    current_user: dict = Depends(get_current_user),
):
    return await auth_service.change_password(
        current_user["sub"],
        data.current_password,
        data.new_password,
    )


@router.post("/delete-account", response_model=MessageSchema)
async def delete_account(
    data: DeleteAccountSchema,
    current_user: dict = Depends(get_current_user),
):
    return await auth_service.delete_account(current_user["sub"], data.password)