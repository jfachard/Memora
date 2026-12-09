from pydantic import BaseModel


class StreakDaySchema(BaseModel):
    date: str
    cards_reviewed: int


class StreakStatsSchema(BaseModel):
    current_streak: int
    longest_streak: int
    activity: list[StreakDaySchema]


class DeckStatSchema(BaseModel):
    deck_id: str
    title: str
    total: int
    mastered: int
    learning: int
    new: int


class ReviewHistoryPointSchema(BaseModel):
    date: str
    reviews: int


class StatsSummarySchema(BaseModel):
    total_cards_reviewed: int
    total_decks: int
    current_streak: int
