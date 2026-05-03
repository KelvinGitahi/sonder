"""
Assessment Pydantic schemas.

All assessment endpoints use these schemas to ensure strict data validation.
"""

from typing import Dict, List, Optional

from pydantic import BaseModel, Field


# --- Block A: Traits ---

class BlockARequest(BaseModel):
    selected_adjectives: List[str]
    ideal_adjectives: List[str]


# --- Block B: Scenarios ---

class BlockBRequest(BaseModel):
    scenario_responses: Dict[str, str]  # scenario_key -> option_key


# --- Block C: Values ---

class ValueEntrySchema(BaseModel):
    dimension: str
    self_importance: int = Field(ge=0, le=4)
    partner_importance: int = Field(ge=0, le=4)


class BlockCRequest(BaseModel):
    values: List[ValueEntrySchema]
    ranked_top_5: List[str]


# --- Block D: Lifestyle ---

class BlockDRequest(BaseModel):
    relationship_structure: Optional[str] = None
    wants_children: Optional[bool] = None
    has_children: bool = False
    open_to_relocation: bool = False
    religiosity: int = Field(default=0, ge=0, le=4)
    relationship_pace: Optional[str] = None
    living_style: Optional[str] = None
    geographic_preference: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    lifestyle_dealbreakers: Optional[Dict[str, bool]] = None


# --- Block E: Bio ---

class BlockERequest(BaseModel):
    bio_responses: Dict[str, str]


# --- Progress Tracking ---

class AssessmentProgressResponse(BaseModel):
    current_block: str
    block_a_completed: bool
    block_b_completed: bool
    block_c_completed: bool
    block_d_completed: bool
    block_e_completed: bool
    is_complete: bool


class AssessmentSubmitResponse(BaseModel):
    message: str = "Assessment completed successfully."
