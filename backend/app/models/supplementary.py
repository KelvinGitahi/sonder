"""
SupplementaryContext ORM model.

Covers spec Section 5 (Contextual Data Layer) and PRD PROF-4:
- All supplementary context is fully opt-in
- User controls visibility: algorithm-only / visible-to-matches / both
- Raw content never surfaced to a match without explicit choice
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class SupplementaryContext(Base):
    """
    User-uploaded contextual data: writing samples, blog posts, music playlists.
    Pasted links or uploaded text directly — no scraping, no third-party tokens.
    """
    __tablename__ = "supplementary_contexts"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Content type classification
    context_type: Mapped[str] = mapped_column(
        String(30), nullable=False
    )  # 'writing_sample' | 'blog_post' | 'music_playlist' | 'other'

    # The actual content (pasted text or URL)
    title: Mapped[str | None] = mapped_column(String(256), nullable=True)
    content: Mapped[str | None] = mapped_column(Text, nullable=True)
    url: Mapped[str | None] = mapped_column(String(2048), nullable=True)

    # Visibility control: algorithm-only / visible-to-matches / both
    visibility: Mapped[str] = mapped_column(
        String(20), default="algorithm_only"
    )  # 'algorithm_only' | 'visible_to_matches' | 'both'

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    def __repr__(self) -> str:
        return f"<SupplementaryContext type={self.context_type} visibility={self.visibility}>"
