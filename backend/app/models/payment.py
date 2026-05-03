"""
Payment ORM model.

Covers PRD requirements:
- PAY-1: One-time payment via Stripe
- PAY-2: Payment after assessment, before match access
- PAY-4: Webhook handling for payment events
- PAY-5: No recurring billing
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, String, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Payment(Base):
    """
    One-time payment record. Stripe Checkout (hosted page) — no custom card form at v1.
    Webhook events are deduplicated via stripe_session_id uniqueness.
    """
    __tablename__ = "payments"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Stripe references
    stripe_session_id: Mapped[str] = mapped_column(
        String(256), unique=True, nullable=False
    )
    stripe_payment_intent_id: Mapped[str | None] = mapped_column(
        String(256), nullable=True
    )
    stripe_customer_id: Mapped[str | None] = mapped_column(
        String(256), nullable=True
    )

    # Payment details
    amount: Mapped[float] = mapped_column(Float, nullable=False)
    currency: Mapped[str] = mapped_column(String(3), default="usd")
    status: Mapped[str] = mapped_column(
        String(20), default="pending"
    )  # 'pending' | 'completed' | 'failed' | 'refunded'

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # Relationships
    user: Mapped["User"] = relationship(back_populates="payments")

    def __repr__(self) -> str:
        return f"<Payment user={self.user_id} status={self.status}>"


from app.models.user import User  # noqa: E402
