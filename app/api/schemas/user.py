from datetime import datetime
from pydantic import BaseModel, EmailStr, field_validator

# DTO pour l'inscription — ce que le client envoie
class RegisterSchema(BaseModel):
    username: str
    email: EmailStr        # valide automatiquement le format email
    password: str

    # Equivalent de @MinLength(8)
    @field_validator("password")
    @classmethod
    def password_min_length(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v

    # Equivalent de @MaxLength(20)
    @field_validator("username")
    @classmethod
    def username_max_length(cls, v: str) -> str:
        if len(v) > 20:
            raise ValueError("Username must be at most 20 characters")
        return v

# DTO pour la connexion
class LoginSchema(BaseModel):
    email: EmailStr
    password: str

# Ce que l'API retourne après auth — jamais le password_hash
class TokenSchema(BaseModel):
    access_token: str
    refresh_token: str

# DTO pour le refresh token
class RefreshSchema(BaseModel):
    refresh_token: str


class UserPublicSchema(BaseModel):
    id: str
    username: str
    email: EmailStr
    created_at: datetime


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