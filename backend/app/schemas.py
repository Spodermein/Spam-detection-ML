from pydantic import BaseModel
from typing import List, Optional


class SpamRequest(BaseModel):
    text: str


class ExplanationItem(BaseModel):
    word: str
    contribution: float


class SpamResponse(BaseModel):
    spam_probability: float
    is_spam: bool
    threshold: float
    prediction_id: int
    explanation: Optional[List[ExplanationItem]] = []
