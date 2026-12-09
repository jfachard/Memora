from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from schemas.deck import DeckCategory
from schemas.stats import StatsSummarySchema


class DashboardDeckSchema(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: str = Field(validation_alias="_id", serialization_alias="_id")
    user_id: str
    title: str
    categories: list[DeckCategory]
    tags: list[str] = []
    source_pdf_url: Optional[str] = None
    is_archived: bool = False
    created_at: datetime
    updated_at: datetime
    due_count: int
    total: int
    mastered: int
    learning: int
    new: int
    mastery_pct: int


class DashboardSchema(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    decks: list[DashboardDeckSchema]
    summary: StatsSummarySchema
    total_due: int
    focus_deck_id: Optional[str] = None
