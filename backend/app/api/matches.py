"""
Matches API routes.
"""

from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.match import Match
from app.models.profile import UserProfile
from app.models.revealed_preference import RevealedPreference
from app.schemas.match import MatchListResponse, MatchDetailResponse, RevealResponse

router = APIRouter(prefix="/api/matches", tags=["matches"])

@router.get("", response_model=List[MatchListResponse])
async def get_matches(
    user: User = Depends(get_current_user), 
    db: AsyncSession = Depends(get_db)
):
    """Retrieve all active matches for the authenticated user."""
    
    # Matches where user is user1 or user2
    result = await db.execute(
        select(Match)
        .where(
            or_(
                Match.user1_id == user.id,
                Match.user2_id == user.id
            ),
            Match.status != "rejected"
        )
        .order_by(Match.score_composite.desc())
    )
    matches = result.scalars().all()
    
    response_list = []
    for match in matches:
        # Identify the target profile ID
        target_user_id = match.user2_id if match.user1_id == user.id else match.user1_id
        
        # Fetch target profile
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
                    "age": None,  # Add age calc here later
                    "city": target_profile.city,
                    "country": target_profile.country
                },
                score_composite=match.score_composite,
                score_ocean=match.score_ocean,
                score_attachment=match.score_attachment,
                score_values=match.score_values,
                rationale=match.rationale,
                status=match.status,
                created_at=match.created_at
            )
        )
        
    return response_list

@router.get("/{match_id}", response_model=MatchDetailResponse)
async def get_match_detail(
    match_id: str,
    user: User = Depends(get_current_user), 
    db: AsyncSession = Depends(get_db)
):
    """Get detailed information for a specific match."""
    result = await db.execute(
        select(Match).where(
            Match.id == match_id,
            or_(Match.user1_id == user.id, Match.user2_id == user.id)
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
        
    # Check if revealed
    reveal_result = await db.execute(
        select(RevealedPreference).where(
            RevealedPreference.revealer_id == user.id,
            RevealedPreference.target_id == target_user_id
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
            "country": target_profile.country
        },
        score_composite=match.score_composite,
        score_ocean=match.score_ocean,
        score_attachment=match.score_attachment,
        score_values=match.score_values,
        rationale=match.rationale,
        status=match.status,
        created_at=match.created_at,
        target_values_top5=target_profile.values_ranked_top5,
        target_bio_responses=target_profile.bio_responses,
        has_been_revealed=has_revealed
    )

@router.post("/{match_id}/reveal", response_model=RevealResponse)
async def reveal_match(
    match_id: str,
    user: User = Depends(get_current_user), 
    db: AsyncSession = Depends(get_db)
):
    """Reveal detailed profile, deducting a credit."""
    result = await db.execute(
        select(Match).where(
            Match.id == match_id,
            or_(Match.user1_id == user.id, Match.user2_id == user.id)
        )
    )
    match = result.scalar_one_or_none()
    
    if not match:
        raise HTTPException(status_code=404, detail="Match not found.")
        
    target_user_id = match.user2_id if match.user1_id == user.id else match.user1_id
    
    # Check if already revealed
    reveal_result = await db.execute(
        select(RevealedPreference).where(
            RevealedPreference.revealer_id == user.id,
            RevealedPreference.target_id == target_user_id
        )
    )
    if reveal_result.scalar_one_or_none():
        return RevealResponse(success=True, remaining_credits=0, message="Already revealed.")
        
    # TODO: Implement credits system logic here when billing is integrated
    # For now, just allow the reveal
    
    reveal = RevealedPreference(
        revealer_id=user.id,
        target_id=target_user_id,
        preference_type="profile_reveal"
    )
    db.add(reveal)
    await db.commit()
    
    return RevealResponse(
        success=True, 
        remaining_credits=99, # Mock credit count
        message="Profile revealed successfully."
    )
