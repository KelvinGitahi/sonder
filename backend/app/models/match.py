"""
Match and MatchFeedback ORM models.

Covers PRD requirements:
- MATCH-1 through MATCH-10: Shortlist management
- EXP-3: Close match with feedback
- EXP-5: Match status lifecycle
- FB-1: Post-close feedback
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, String, Text, func
from sqlalchemy.dialects.postgresql import JSON, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Match(Base):
    """
    A match between two users. Created by the matching pipeline.

    Lifecycle (EXP-5): active → contacted → met / closed

    IMPORTANT: The API must never return raw compatibility scores,
    composite scores, or LLM modifiers to the client (Algorithm Rule 7).
    Only match metadata, profile data, and the LLM rationale string.
    """
    __tablename__ = "matches"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    # The two matched users
    user_a_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    user_b_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # --- Internal scores (NEVER exposed to frontend) ---
    composite_score: Mapped[float] = mapped_column(Float, nullable=False)
    llm_modifier: Mapped[float | None] = mapped_column(Float, nullable=True)
    final_score: Mapped[float] = mapped_column(Float, nullable=False)

    # --- LLM Reasoning (rationale IS shown to users, opt-in) ---
    llm_rationale: Mapped[str | None] = mapped_column(Text, nullable=True)
    llm_resonance_signals: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    llm_friction_signals: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    llm_assessment: Mapped[str | None] = mapped_column(
        String(20), nullable=True
    )  # 'high' | 'moderate' | 'lower'
    llm_confidence: Mapped[float | None] = mapped_column(Float, nullable=True)

    # --- Match Status ---
    status: Mapped[str] = mapped_column(
        String(20), default="active"
    )  # 'active' | 'contacted' | 'met' | 'closed'

    # Track which user closed the match (if closed)
    closed_by_user_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), nullable=True
    )

    # --- Slot timing (MATCH-8: 24hr delay before new match fills slot) ---
    slot_available_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # --- Timestamps ---
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
    closed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # Relationships
    user_a: Mapped["User"] = relationship(foreign_keys=[user_a_id])
    user_b: Mapped["User"] = relationship(foreign_keys=[user_b_id])
    feedback: Mapped[list["MatchFeedback"]] = relationship(
        back_populates="match", cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        return f"<Match {self.user_a_id} ↔ {self.user_b_id} status={self.status}>"


# Import for relationship resolution
from app.models.user import User  # noqa: E402


class MatchFeedback(Base):
    """
    Post-close feedback from a user about a match (FB-1).

    mismatch_category is multi-select from:
    values, lifestyle, communication, emotional_dynamic, intellectual_fit, chemistry

    Revealed preference modifiers are derived from patterns in this data (FB-3).
    """
    __tablename__ = "match_feedback"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    match_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("matches.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Feedback data (matches spec Section 6)
    mismatch_categories: Mapped[list | None] = mapped_column(
        JSON, nullable=True
    )  # Array of category strings
    optional_note: Mapped[str | None] = mapped_column(Text, nullable=True)
    would_adjust: Mapped[bool | None] = mapped_column(None, nullable=True)

    # Outcome tracking (EXP-4)
    outcome: Mapped[str | None] = mapped_column(
        String(20), nullable=True
    )  # 'met' | 'still_talking' | None

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    # Relationships
    match: Mapped["Match"] = relationship(back_populates="feedback")

    def __repr__(self) -> str:
        return f"<MatchFeedback match={self.match_id} user={self.user_id}>"
