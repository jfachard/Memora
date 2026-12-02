from fastapi import APIRouter, Depends
from schemas.user import (
    RegisterSchema,
    LoginSchema,
    RefreshSchema,
    TokenSchema,
    UserPublicSchema,
    ChangePasswordSchema,
    DeleteAccountSchema,
)
from services import auth as auth_service
from core.dependencies import get_current_user

# Equivalent de @Controller('auth')
router = APIRouter(prefix="/auth", tags=["auth"])

# Equivalent de @Post('register')
@router.post("/register", response_model=TokenSchema)
async def register(data: RegisterSchema):
    return await auth_service.register(data)

# Equivalent de @Post('login')
@router.post("/login", response_model=TokenSchema)
async def login(data: LoginSchema):
    return await auth_service.login(data)

# Equivalent de @Post('refresh')
@router.post("/refresh", response_model=TokenSchema)
async def refresh(data: RefreshSchema):
    return await auth_service.refresh(data.refresh_token)

# Equivalent de @UseGuards(JwtAuthGuard) + @Post('logout')
@router.post("/logout")
async def logout(current_user: dict = Depends(get_current_user)):
    return await auth_service.logout(current_user["sub"])


@router.get("/me", response_model=UserPublicSchema)
async def me(current_user: dict = Depends(get_current_user)):
    return await auth_service.get_me(current_user["sub"])


@router.post("/change-password")
async def change_password(
    data: ChangePasswordSchema,
    current_user: dict = Depends(get_current_user),
):
    return await auth_service.change_password(
        current_user["sub"],
        data.current_password,
        data.new_password,
    )


@router.post("/delete-account")
async def delete_account(
    data: DeleteAccountSchema,
    current_user: dict = Depends(get_current_user),
):
    return await auth_service.delete_account(current_user["sub"], data.password)