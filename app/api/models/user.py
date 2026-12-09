from datetime import datetime, timezone
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from core.timezone_utils import DEFAULT_TIMEZONE


class UserModel(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: Optional[str] = Field(default=None, alias="_id")
    username: str
    email: str
    password_hash: str
    token_version: int = 0
    timezone: str = DEFAULT_TIMEZONE
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
