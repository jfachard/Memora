from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator


class CreateCardSchema(BaseModel):
    front_text: str
    back_text: str
    front_image_url: Optional[str] = None
    back_image_url: Optional[str] = None

    @field_validator("front_text", "back_text")
    @classmethod
    def text_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Text cannot be empty")
        return v.strip()


class UpdateCardSchema(BaseModel):
    front_text: Optional[str] = None
    back_text: Optional[str] = None
    front_image_url: Optional[str] = None
    back_image_url: Optional[str] = None

    @field_validator("front_text", "back_text")
    @classmethod
    def text_not_empty(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        if not v.strip():
            raise ValueError("Text cannot be empty")
        return v.strip()


class CardOutSchema(BaseModel):
    model_config = ConfigDict(populate_by_name=True, from_attributes=True)

    id: str = Field(validation_alias="_id", serialization_alias="_id")
    deck_id: str
    front_text: str
    back_text: str
    front_image_url: Optional[str] = None
    back_image_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime
