from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, date

class ReviewStateModel(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    card_id: str
    user_id: str
    deck_id: Optional[str] = None
    ease_factor: float = 2.5
    interval: int = 0
    repetitions: int = 0
    last_grade: Optional[int] = None
    next_review_at: datetime = Field(default_factory=datetime.utcnow)
    last_reviewed_at: Optional[datetime] = None

    class Config:
        populate_by_name = True

class ReviewLogModel(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    card_id: str
    user_id: str
    grade: int
    interval_before: int
    interval_after: int
    reviewed_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True

class StudyStreakModel(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    user_id: str
    date: str
    cards_reviewed: int = 0

    class Config:
        populate_by_name = True