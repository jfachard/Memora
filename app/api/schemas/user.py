from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, field_validator

from core.timezone_utils import is_valid_timezone


class RegisterSchema(BaseModel):
    username: str
    email: EmailStr
    password: str
    timezone: Optional[str] = None

    @field_validator("password")
    @classmethod
    def password_min_length(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v

    @field_validator("username")
    @classmethod
    def username_max_length(cls, v: str) -> str:
        if len(v) > 20:
            raise ValueError("Username must be at most 20 characters")
        return v

    @field_validator("timezone")
    @classmethod
    def timezone_valid(cls, v: Optional[str]) -> Optional[str]:
        if v is None or not v.strip():
            return None
        name = v.strip()
        if not is_valid_timezone(name):
            raise ValueError("Invalid timezone")
        return name


class LoginSchema(BaseModel):
    email: EmailStr
    password: str


class TokenSchema(BaseModel):
    access_token: str
    refresh_token: str


class RefreshSchema(BaseModel):
    refresh_token: str


class UserPublicSchema(BaseModel):
    id: str
    username: str
    email: EmailStr
    timezone: str = "UTC"
    created_at: datetime


class UpdateProfileSchema(BaseModel):
    timezone: Optional[str] = None

    @field_validator("timezone")
    @classmethod
    def timezone_valid(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        name = v.strip()
        if not name:
            raise ValueError("Timezone cannot be empty")
        if not is_valid_timezone(name):
            raise ValueError("Invalid timezone")
        return name


class ChangePasswordSchema(BaseModel):
    current_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def new_password_min_length(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v


class DeleteAccountSchema(BaseModel):
    password: str


class ForgotPasswordSchema(BaseModel):
    email: EmailStr


class ForgotPasswordResponseSchema(BaseModel):
    message: str
    reset_token: Optional[str] = None


class ResetPasswordSchema(BaseModel):
    token: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def new_password_min_length(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v
