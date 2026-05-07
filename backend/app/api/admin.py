"""
Admin API routes — protected by is_admin flag.
"""

from datetime import datetime
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.match import Match
from app.models.user import User

router = APIRouter(prefix="/api/admin", tags=["admin"])


async def require_admin(user: User = Depends(get_current_user)) -> User:
    if not user.is_admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required.")
    return user


class AdminStats(BaseModel):
    total_users: int
    verified_users: int
    paid_users: int
    total_matches: int


class AdminUserRow(BaseModel):
    id: str
    email: str
    is_email_verified: bool
    has_paid: bool
    is_admin: bool
    joined_at: datetime


@router.get("/stats", response_model=AdminStats)
async def get_stats(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    total_users = (await db.execute(select(func.count()).select_from(User))).scalar_one()
    verified_users = (
        await db.execute(select(func.count()).select_from(User).where(User.is_email_verified == True))
    ).scalar_one()
    paid_users = (
        await db.execute(select(func.count()).select_from(User).where(User.has_paid == True))
    ).scalar_one()
    total_matches = (await db.execute(select(func.count()).select_from(Match))).scalar_one()

    return AdminStats(
        total_users=total_users,
        verified_users=verified_users,
        paid_users=paid_users,
        total_matches=total_matches,
    )


@router.get("/users", response_model=List[AdminUserRow])
async def get_users(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(User).order_by(User.created_at.desc()).limit(100)
    )
    users = result.scalars().all()
    return [
        AdminUserRow(
            id=str(u.id),
            email=u.email,
            is_email_verified=u.is_email_verified,
            has_paid=u.has_paid,
            is_admin=u.is_admin,
            joined_at=u.created_at,
        )
        for u in users
    ]
