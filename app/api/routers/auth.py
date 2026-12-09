from fastapi import APIRouter, Depends, Request

from core.dependencies import get_current_user
from core.rate_limit import enforce_auth_rate_limit
from schemas.common import MessageSchema
from schemas.user import (
    ChangePasswordSchema,
    DeleteAccountSchema,
    ForgotPasswordResponseSchema,
    ForgotPasswordSchema,
    LoginSchema,
    RefreshSchema,
    RegisterSchema,
    ResetPasswordSchema,
    TokenSchema,
    UpdateProfileSchema,
    UserPublicSchema,
)
from services import auth as auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenSchema)
async def register(data: RegisterSchema, request: Request):
    enforce_auth_rate_limit(request)
    return await auth_service.register(data)


@router.post("/login", response_model=TokenSchema)
async def login(data: LoginSchema, request: Request):
    enforce_auth_rate_limit(request)
    return await auth_service.login(data)


@router.post("/refresh", response_model=TokenSchema)
async def refresh(data: RefreshSchema, request: Request):
    enforce_auth_rate_limit(request)
    return await auth_service.refresh(data.refresh_token)


@router.post("/logout", response_model=MessageSchema)
async def logout(current_user: dict = Depends(get_current_user)):
    return await auth_service.logout(current_user["sub"])


@router.get("/me", response_model=UserPublicSchema)
async def me(current_user: dict = Depends(get_current_user)):
    return await auth_service.get_me(current_user["sub"])


@router.patch("/me", response_model=UserPublicSchema)
async def update_me(
    data: UpdateProfileSchema,
    current_user: dict = Depends(get_current_user),
):
    return await auth_service.update_profile(current_user["sub"], data)


@router.post("/change-password", response_model=TokenSchema)
async def change_password(
    data: ChangePasswordSchema,
    request: Request,
    current_user: dict = Depends(get_current_user),
):
    enforce_auth_rate_limit(request)
    return await auth_service.change_password(
        current_user["sub"],
        data.current_password,
        data.new_password,
    )


@router.post("/forgot-password", response_model=ForgotPasswordResponseSchema)
async def forgot_password(data: ForgotPasswordSchema, request: Request):
    enforce_auth_rate_limit(request)
    return await auth_service.forgot_password(data.email)


@router.post("/reset-password", response_model=TokenSchema)
async def reset_password(data: ResetPasswordSchema, request: Request):
    enforce_auth_rate_limit(request)
    return await auth_service.reset_password(data.token, data.new_password)


@router.post("/delete-account", response_model=MessageSchema)
async def delete_account(
    data: DeleteAccountSchema,
    current_user: dict = Depends(get_current_user),
):
    return await auth_service.delete_account(current_user["sub"], data.password)
