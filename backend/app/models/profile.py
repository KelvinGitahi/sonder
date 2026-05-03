"""
UserProfile, ValueEntry, and AssessmentProgress ORM models.

Maps directly to the spec's data model (Section 7):
- OceanScores → flattened as columns on UserProfile
- AttachmentScores → flattened as columns on UserProfile
- RelationalStyleFlags → flattened as columns on UserProfile
- LifestyleProfile → flattened as columns on UserProfile
- ValueEntry → separate table (one-to-many)
- Bio responses, dealbreakers, ranked values → JSON columns
- AssessmentProgress → tracks block-by-block completion (ASSESS-2)
"""

import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSON, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class UserProfile(Base):
    """
    Complete psychometric profile produced by the assessment.
    Mirrors the spec's UserProfile dataclass with nested structs
    flattened into columns for query efficiency.
    """
    __tablename__ = "user_profiles"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
    )

    # --- OCEAN Scores (continuous, 0–100 per trait) ---
    # DECISION: Flattened from OceanScores dataclass for direct SQL queries
    # during candidate pool filtering. Never discretise to categories.
    ocean_openness: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    ocean_conscientiousness: Mapped[float] = mapped_column(
        Float, nullable=False, default=0.0
    )
    ocean_extraversion: Mapped[float] = mapped_column(
        Float, nullable=False, default=0.0
    )
    ocean_agreeableness: Mapped[float] = mapped_column(
        Float, nullable=False, default=0.0
    )
    ocean_neuroticism: Mapped[float] = mapped_column(
        Float, nullable=False, default=0.0
    )

    # --- Attachment Scores (ECR-R axes, continuous 0–100) ---
    attachment_anxiety: Mapped[float] = mapped_column(
        Float, nullable=False, default=0.0
    )
    attachment_avoidance: Mapped[float] = mapped_column(
        Float, nullable=False, default=0.0
    )

    # --- Relational Style Flags (LLM input only — not numerically scored) ---
    conflict_response: Mapped[str | None] = mapped_column(
        String(20), nullable=True
    )  # 'engage' | 'withdraw' | 'mixed'
    communication_directness: Mapped[str | None] = mapped_column(
        String(20), nullable=True
    )  # 'direct' | 'indirect' | 'mixed'
    repair_tendency: Mapped[str | None] = mapped_column(
        String(20), nullable=True
    )  # 'high' | 'medium' | 'low'
    criticism_pattern: Mapped[str | None] = mapped_column(
        String(30), nullable=True
    )  # 'behaviour-focused' | 'character-focused'

    # --- Lifestyle Profile ---
    relationship_structure: Mapped[str | None] = mapped_column(
        String(20), nullable=True
    )  # 'monogamous' | 'open' | 'undefined'
    wants_children: Mapped[bool | None] = mapped_column(
        Boolean, nullable=True
    )  # None = open
    has_children: Mapped[bool] = mapped_column(Boolean, default=False)
    open_to_relocation: Mapped[bool] = mapped_column(Boolean, default=False)
    religiosity: Mapped[int] = mapped_column(
        Integer, default=0
    )  # 0–4
    relationship_pace: Mapped[str | None] = mapped_column(
        String(20), nullable=True
    )  # 'slow' | 'moderate' | 'fast'
    living_style: Mapped[str | None] = mapped_column(
        String(20), nullable=True
    )  # 'urban' | 'suburban' | 'rural'

    # --- Geographic Filter (MATCH-10) ---
    geographic_preference: Mapped[str | None] = mapped_column(
        String(20), nullable=True
    )  # 'same_city' | 'same_country' | 'open'
    city: Mapped[str | None] = mapped_column(String(128), nullable=True)
    country: Mapped[str | None] = mapped_column(String(128), nullable=True)

    # --- Values: ranked top 5 and dealbreakers stored as arrays ---
    values_ranked_top5: Mapped[list | None] = mapped_column(
        ARRAY(String), nullable=True
    )
    dealbreakers: Mapped[list | None] = mapped_column(
        ARRAY(String), nullable=True
    )

    # --- Lifestyle dealbreakers (items marked non-negotiable in Block D) ---
    lifestyle_dealbreakers: Mapped[dict | None] = mapped_column(
        JSON, nullable=True
    )

    # --- Bio Responses (Block E — prompt_key: free_text) ---
    bio_responses: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    # --- Profile Confidence (0–1; reduced on vouch divergence) ---
    profile_confidence: Mapped[float] = mapped_column(Float, default=1.0)

    # --- Photos (PROF-3: 1–6 photos, not algorithm input) ---
    photo_urls: Mapped[list | None] = mapped_column(ARRAY(String), nullable=True)

    # --- Display fields ---
    display_name: Mapped[str | None] = mapped_column(String(128), nullable=True)
    age: Mapped[int | None] = mapped_column(Integer, nullable=True)
    gender: Mapped[str | None] = mapped_column(String(50), nullable=True)
    gender_preference: Mapped[str | None] = mapped_column(String(50), nullable=True)

    # --- Timestamps ---
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # --- Relationships ---
    user: Mapped["User"] = relationship(back_populates="profile")
    values: Mapped[list["ValueEntry"]] = relationship(
        back_populates="profile", cascade="all, delete-orphan"
    )

    def get_ocean_dict(self) -> dict[str, float]:
        """Return OCEAN scores as dict keyed by trait letter for scoring functions."""
        return {
            "O": self.ocean_openness,
            "C": self.ocean_conscientiousness,
            "E": self.ocean_extraversion,
            "A": self.ocean_agreeableness,
            "N": self.ocean_neuroticism,
        }

    def get_attachment_style(self) -> str:
        """Classify attachment into quadrant for matrix lookup."""
        if self.attachment_anxiety < 40 and self.attachment_avoidance < 40:
            return "secure"
        elif self.attachment_anxiety >= 40 and self.attachment_avoidance < 40:
            return "anxious"
        elif self.attachment_anxiety < 40 and self.attachment_avoidance >= 40:
            return "avoidant"
        else:
            return "fearful_avoidant"

    def __repr__(self) -> str:
        return f"<UserProfile user={self.user_id}>"


# Need to import User for relationship resolution
from app.models.user import User  # noqa: E402


class ValueEntry(Base):
    """
    Individual value domain rating from the assessment (Block C).
    14 domains, each rated on dual axes: self-importance and partner-importance.
    partner_importance of 4 = non-negotiable.
    """
    __tablename__ = "value_entries"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    profile_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    dimension: Mapped[str] = mapped_column(
        String(30), nullable=False
    )  # One of the 14 value domains
    self_importance: Mapped[float] = mapped_column(Float, nullable=False)  # 0–4
    partner_importance: Mapped[float] = mapped_column(Float, nullable=False)  # 0–4
    rank_position: Mapped[int | None] = mapped_column(
        Integer, nullable=True
    )  # Position in top-5 ranking, null if not in top 5

    # Relationships
    profile: Mapped["UserProfile"] = relationship(back_populates="values")

    def __repr__(self) -> str:
        return f"<ValueEntry {self.dimension} self={self.self_importance} partner={self.partner_importance}>"


class AssessmentProgress(Base):
    """
    Tracks assessment progress per user, enabling resume across sessions
    and devices (ASSESS-2). Server-side persistence, not localStorage.
    """
    __tablename__ = "assessment_progress"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
    )

    # Block completion status
    block_a_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    block_b_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    block_c_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    block_d_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    block_e_completed: Mapped[bool] = mapped_column(Boolean, default=False)

    # Raw responses stored as JSON for each block (allows resume mid-block)
    block_a_data: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    block_b_data: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    block_c_data: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    block_d_data: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    block_e_data: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    # Current block pointer
    current_block: Mapped[str] = mapped_column(String(10), default="A")

    # Timestamps
    started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    last_saved_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    @property
    def is_complete(self) -> bool:
        return all([
            self.block_a_completed,
            self.block_b_completed,
            self.block_c_completed,
            self.block_d_completed,
            self.block_e_completed,
        ])

    def __repr__(self) -> str:
        return f"<AssessmentProgress user={self.user_id} block={self.current_block}>"
