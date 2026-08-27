from pydantic import BaseModel, field_validator
from typing import Optional
from enum import Enum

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
