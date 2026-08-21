from pydantic import BaseModel, field_validator
from typing import Optional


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