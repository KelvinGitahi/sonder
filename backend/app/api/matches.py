"""
Matches API routes.
"""

import random
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.matching.engine import evaluate_hard_filters
from app.models.user import User
from app.models.match import Match
from app.models.profile import UserProfile
from app.models.revealed_preference import RevealedPreference
from app.schemas.match import MatchListResponse, MatchDetailResponse, PreviewProfile, RevealResponse

router = APIRouter(prefix="/api/matches", tags=["matches"])


@router.get("/previews", response_model=List[PreviewProfile])
async def get_match_previews(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Return up to 3 dealbreaker-filtered random profiles for the pending-matches state."""
    my_profile_result = await db.execute(
        select(UserProfile).where(UserProfile.user_id == user.id)
    )
    my_profile = my_profile_result.scalar_one_or_none()
    if not my_profile:
        return []

    result = await db.execute(
        select(UserProfile)
        .where(UserProfile.user_id != user.id)
        .limit(50)
    )
    candidates = result.scalars().all()

    compatible = [p for p in candidates if evaluate_hard_filters(my_profile, p)]
    sample = random.sample(compatible, min(3, len(compatible)))

    return [
        PreviewProfile(
            id=str(p.user_id),
            display_name=p.display_name,
            city=p.city,
            country=p.country,
        )
        for p in sample
    ]


@router.get("", response_model=List[MatchListResponse])
async def get_matches(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Match)
        .where(
            or_(Match.user1_id == user.id, Match.user2_id == user.id),
            Match.status != "rejected",
        )
        .order_by(Match.score_composite.desc())
    )
    matches = result.scalars().all()

    response_list = []
    for match in matches:
        target_user_id = match.user2_id if match.user1_id == user.id else match.user1_id
        prof_result = await db.execute(
            select(UserProfile).where(UserProfile.user_id == target_user_id)
        )
        target_profile = prof_result.scalar_one_or_none()
        if not target_profile:
            continue
        response_list.append(
            MatchListResponse(
                id=str(match.id),
                target_profile={
                    "id": str(target_profile.user_id),
                    "display_name": target_profile.display_name,
                    "age": None,
                    "city": target_profile.city,
                    "country": target_profile.country,
                },
                score_composite=match.score_composite,
                score_ocean=match.score_ocean,
                score_attachment=match.score_attachment,
                score_values=match.score_values,
                rationale=match.rationale,
                status=match.status,
                created_at=match.created_at,
            )
        )
    return response_list


@router.get("/{match_id}", response_model=MatchDetailResponse)
async def get_match_detail(
    match_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Match).where(
            Match.id == match_id,
            or_(Match.user1_id == user.id, Match.user2_id == user.id),
        )
    )
    match = result.scalar_one_or_none()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found.")

    target_user_id = match.user2_id if match.user1_id == user.id else match.user1_id
    prof_result = await db.execute(
        select(UserProfile).where(UserProfile.user_id == target_user_id)
    )
    target_profile = prof_result.scalar_one_or_none()
    if not target_profile:
        raise HTTPException(status_code=404, detail="Profile not found.")

    reveal_result = await db.execute(
        select(RevealedPreference).where(
            RevealedPreference.revealer_id == user.id,
            RevealedPreference.target_id == target_user_id,
        )
    )
    has_revealed = reveal_result.scalar_one_or_none() is not None

    return MatchDetailResponse(
        id=str(match.id),
        target_profile={
            "id": str(target_profile.user_id),
            "display_name": target_profile.display_name,
            "age": None,
            "city": target_profile.city,
            "country": target_profile.country,
        },
        score_composite=match.score_composite,
        score_ocean=match.score_ocean,
        score_attachment=match.score_attachment,
        score_values=match.score_values,
        rationale=match.rationale,
        status=match.status,
        created_at=match.created_at,
        target_values_top5=target_profile.values_ranked_top5 or [],
        target_bio_responses=target_profile.bio_responses or {},
        has_been_revealed=has_revealed,
    )


@router.post("/{match_id}/reveal", response_model=RevealResponse)
async def reveal_match(
    match_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Match).where(
            Match.id == match_id,
            or_(Match.user1_id == user.id, Match.user2_id == user.id),
        )
    )
    match = result.scalar_one_or_none()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found.")

    target_user_id = match.user2_id if match.user1_id == user.id else match.user1_id

    reveal_result = await db.execute(
        select(RevealedPreference).where(
            RevealedPreference.revealer_id == user.id,
            RevealedPreference.target_id == target_user_id,
        )
    )
    if reveal_result.scalar_one_or_none():
        return RevealResponse(success=True, remaining_credits=0, message="Already revealed.")

    reveal = RevealedPreference(
        revealer_id=user.id,
        target_id=target_user_id,
        preference_type="profile_reveal",
    )
    db.add(reveal)
    await db.commit()

    return RevealResponse(success=True, remaining_credits=99, message="Profile revealed successfully.")
