from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class CardModel(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    deck_id: str
    front_text: str
    back_text: str
    front_image_url: Optional[str] = None
    back_image_url: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True