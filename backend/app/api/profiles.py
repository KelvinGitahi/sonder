"""
Profile API routes — authenticated profile management.
"""

from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.profile import UserProfile
from app.models.user import User

router = APIRouter(prefix="/api/profiles", tags=["profiles"])


class ProfileUpdateRequest(BaseModel):
    display_name: str | None = None
    bio_responses: dict[str, Any] | None = None
    lifestyle_dealbreakers: dict[str, Any] | None = None
    is_paused: bool | None = None


class ProfileResponse(BaseModel):
    id: str
    display_name: str | None = None
    city: str | None = None
    country: str | None = None
    bio_responses: dict | None = None
    lifestyle_dealbreakers: dict | None = None
    is_paused: bool = False


@router.get("/me", response_model=ProfileResponse)
async def get_my_profile(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(UserProfile).where(UserProfile.user_id == user.id))
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found.")
    return ProfileResponse(
        id=str(profile.user_id),
        display_name=profile.display_name,
        city=profile.city,
        country=profile.country,
        bio_responses=profile.bio_responses,
        lifestyle_dealbreakers=profile.lifestyle_dealbreakers,
        is_paused=user.is_paused,
    )


@router.patch("/me", response_model=ProfileResponse)
async def update_my_profile(
    payload: ProfileUpdateRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(UserProfile).where(UserProfile.user_id == user.id))
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found.")

    if payload.display_name is not None:
        profile.display_name = payload.display_name
    if payload.bio_responses is not None:
        profile.bio_responses = payload.bio_responses
    if payload.lifestyle_dealbreakers is not None:
        profile.lifestyle_dealbreakers = payload.lifestyle_dealbreakers
    if payload.is_paused is not None:
        user.is_paused = payload.is_paused

    await db.commit()
    await db.refresh(profile)

    return ProfileResponse(
        id=str(profile.user_id),
        display_name=profile.display_name,
        city=profile.city,
        country=profile.country,
        bio_responses=profile.bio_responses,
        lifestyle_dealbreakers=profile.lifestyle_dealbreakers,
        is_paused=user.is_paused,
    )
