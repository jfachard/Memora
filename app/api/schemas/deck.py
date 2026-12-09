from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator


class DeckCategory(str, Enum):
    MATHEMATICS = "mathematics"
    HISTORY = "history"
    GEOGRAPHY = "geography"
    SCIENCE = "science"
    LANGUAGES = "languages"
    LITERATURE = "literature"
    PHILOSOPHY = "philosophy"
    LAW = "law"
    ECONOMICS = "economics"
    COMPUTER_SCIENCE = "computer_science"
    MEDICINE = "medicine"
    OTHER = "other"


class CreateDeckSchema(BaseModel):
    title: str
    categories: list[DeckCategory]
    tags: list[str] = []

    @field_validator("title")
    @classmethod
    def title_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Title cannot be empty")
        if len(v) > 100:
            raise ValueError("Title must be at most 100 characters")
        return v.strip()

    @field_validator("categories")
    @classmethod
    def categories_not_empty(cls, v: list[DeckCategory]) -> list[DeckCategory]:
        if not v:
            raise ValueError("At least one category is required")
        if len(v) > 5:
            raise ValueError("Maximum 5 categories allowed")
        return v

    @field_validator("tags")
    @classmethod
    def tags_valid(cls, v: list[str]) -> list[str]:
        if len(v) > 10:
            raise ValueError("Maximum 10 tags allowed")
        return [tag.strip().lower() for tag in v if tag.strip()]


class UpdateDeckSchema(BaseModel):
    title: Optional[str] = None
    categories: Optional[list[DeckCategory]] = None
    tags: Optional[list[str]] = None
    source_pdf_url: Optional[str] = None

    @field_validator("title")
    @classmethod
    def title_not_empty(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        if not v.strip():
            raise ValueError("Title cannot be empty")
        if len(v) > 100:
            raise ValueError("Title must be at most 100 characters")
        return v.strip()

    @field_validator("categories")
    @classmethod
    def categories_valid(
        cls, v: Optional[list[DeckCategory]]
    ) -> Optional[list[DeckCategory]]:
        if v is None:
            return v
        if not v:
            raise ValueError("At least one category is required")
        if len(v) > 5:
            raise ValueError("Maximum 5 categories allowed")
        return v

    @field_validator("tags")
    @classmethod
    def tags_valid(cls, v: Optional[list[str]]) -> Optional[list[str]]:
        if v is None:
            return v
        if len(v) > 10:
            raise ValueError("Maximum 10 tags allowed")
        return [tag.strip().lower() for tag in v if tag.strip()]


class DeckOutSchema(BaseModel):
    model_config = ConfigDict(populate_by_name=True, from_attributes=True)

    id: str = Field(validation_alias="_id", serialization_alias="_id")
    user_id: str
    title: str
    categories: list[DeckCategory]
    tags: list[str] = []
    source_pdf_url: Optional[str] = None
    is_archived: bool = False
    created_at: datetime
    updated_at: datetime
