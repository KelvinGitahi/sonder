"""
Match Pydantic schemas.
"""

from typing import List, Dict, Optional
from datetime import datetime
from pydantic import BaseModel


class MatchProfileStub(BaseModel):
    id: str
    display_name: Optional[str]
    age: Optional[int] = None
    city: Optional[str] = None
    country: Optional[str] = None


class MatchListResponse(BaseModel):
    id: str
    target_profile: MatchProfileStub
    score_composite: float
    score_ocean: float
    score_attachment: float
    score_values: float
    rationale: str
    status: str
    created_at: datetime


class MatchDetailResponse(BaseModel):
    id: str
    target_profile: MatchProfileStub
    score_composite: float
    score_ocean: float
    score_attachment: float
    score_values: float
    rationale: str
    status: str
    created_at: datetime
    target_values_top5: List[str]
    target_bio_responses: Dict[str, str]
    has_been_revealed: bool = False


class PreviewProfile(BaseModel):
    id: str
    display_name: str | None = None
    city: str | None = None
    country: str | None = None


class RevealRequest(BaseModel):
    match_id: str


class RevealResponse(BaseModel):
    success: bool
    remaining_credits: int
    message: str
