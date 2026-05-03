"""
Vouch ORM model.

Covers PRD requirements:
- VOUCH-1: Invite contacts to vouch
- VOUCH-2: Voucher must have own active Sonder account with completed assessment
- VOUCH-3: 3 prompted questions about relational behaviour
- VOUCH-4: Not anonymous; voucher identity known to platform
- VOUCH-5: Content not visible to matches unless explicitly shared
- VOUCH-6: Maximum 5 vouches per user at v1
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.dialects.postgresql import JSON, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Vouch(Base):
    """
    A vouch from one Sonder user about another.

    The LLM cross-references vouch content against self-report;
    significant divergence lowers profile_confidence on UserProfile.
    """
    __tablename__ = "vouches"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    # The user being vouched for
    vouchee_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # The user giving the vouch (must have completed assessment — VOUCH-2)
    voucher_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Status of the vouch request
    status: Mapped[str] = mapped_column(
        String(20), default="pending"
    )  # 'pending' | 'submitted' | 'expired'

    # Invite tracking
    invite_email: Mapped[str | None] = mapped_column(String(320), nullable=True)
    invite_token: Mapped[str | None] = mapped_column(String(256), nullable=True)

    # 3 prompted questions about relational behaviour (VOUCH-3)
    # Stored as JSON: {"q1": "answer", "q2": "answer", "q3": "answer"}
    responses: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    # Visibility control (VOUCH-5): user decides if matches can see vouch content
    visible_to_matches: Mapped[bool] = mapped_column(default=False)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    submitted_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # Relationships
    vouchee: Mapped["User"] = relationship(
        foreign_keys=[vouchee_id], back_populates="vouches_received"
    )
    voucher: Mapped["User"] = relationship(
        foreign_keys=[voucher_id], back_populates="vouches_given"
    )

    def __repr__(self) -> str:
        return f"<Vouch from={self.voucher_id} for={self.vouchee_id} status={self.status}>"


from app.models.user import User  # noqa: E402
