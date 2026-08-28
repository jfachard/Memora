from pydantic import BaseModel, Field


class GradeCardSchema(BaseModel):
    grade: int = Field(..., ge=0, le=3)
