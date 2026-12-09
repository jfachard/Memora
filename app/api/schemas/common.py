from typing import Generic, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class MessageSchema(BaseModel):
    message: str


class PaginatedSchema(BaseModel, Generic[T]):
    items: list[T]
    total: int
    limit: int
    offset: int
    has_more: bool


class UploadUrlSchema(BaseModel):
    url: str


def clamp_limit(value: int | None, default: int, maximum: int) -> int:
    if value is None:
        return default
    return min(max(1, value), maximum)


def clamp_offset(value: int | None) -> int:
    if value is None:
        return 0
    return max(0, value)


DUE_DEFAULT_LIMIT = 100
DUE_MAX_LIMIT = 500
CARDS_DEFAULT_LIMIT = 200
CARDS_MAX_LIMIT = 500


class PaginationParams(BaseModel):
    limit: int = Field(default=100, ge=1)
    offset: int = Field(default=0, ge=0)
