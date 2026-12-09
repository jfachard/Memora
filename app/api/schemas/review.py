from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from schemas.card import CardOutSchema


class GradeCardSchema(BaseModel):
    grade: int = Field(..., ge=0, le=3)


class ReviewStateOutSchema(BaseModel):
    model_config = ConfigDict(populate_by_name=True, from_attributes=True)

    id: str = Field(validation_alias="_id", serialization_alias="_id")
    card_id: str
    user_id: str
    deck_id: Optional[str] = None
    ease_factor: float
    interval: int
    repetitions: int
    last_grade: Optional[int] = None
    next_review_at: datetime
    last_reviewed_at: Optional[datetime] = None


class DueCardOutSchema(CardOutSchema):
    review_state: Optional[ReviewStateOutSchema] = None


class GradeResultSchema(BaseModel):
    card_id: str
    ease_factor: float
    interval: int
    repetitions: int
    next_review_at: datetime
    last_grade: int


class DueSummarySchema(BaseModel):
    total: int
    by_deck: dict[str, int]
