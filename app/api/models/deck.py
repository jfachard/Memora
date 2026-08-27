from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class DeckModel(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    user_id: str
    title: str
    category: str
    tags: list[str] = []
    source_pdf_url: Optional[str] = None
    is_archived: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True