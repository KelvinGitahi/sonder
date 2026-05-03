"""
RevealedPreference ORM model.

Covers PRD requirements:
- FB-3: Revealed preference modifiers updated silently based on feedback patterns
- FB-4: Transparency screen shows effective weighting
- FB-5: User can reset revealed preferences

After ≥3 feedback signals citing the same mismatch reason, a component weight
modifier is applied (cap ±0.20) in the next scoring cycle.
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class RevealedPreference(Base):
    """
    Per-user weight modifiers derived from feedback patterns.

    Acts quietly — never confronts users with contradictions between
    stated and revealed preferences. Users can view and reset their
    effective weighting profile via the transparency screen.
    """
    __tablename__ = "revealed_preferences"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Which component this modifier applies to
    component: Mapped[str] = mapped_column(
        String(30), nullable=False
    )  # 'ocean' | 'attachment' | 'values'

    # The weight modifier (capped at ±0.20 per the spec)
    modifier: Mapped[float] = mapped_column(Float, default=0.0)

    # How many feedback signals contributed to this modifier
    signal_count: Mapped[int] = mapped_column(Integer, default=0)

    # The most common mismatch reason driving this modifier
    primary_reason: Mapped[str | None] = mapped_column(String(30), nullable=True)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    def __repr__(self) -> str:
        return f"<RevealedPreference user={self.user_id} component={self.component} mod={self.modifier}>"
