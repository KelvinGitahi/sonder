"""
Match generation tasks.
"""

import uuid
import logging
import asyncio
from sqlalchemy import select
from celery import shared_task

from app.core.database import async_session_factory as async_session_maker
from app.models.profile import UserProfile
from app.models.match import Match
from app.matching.engine import generate_composite_match

logger = logging.getLogger(__name__)


async def _generate_matches_async(user_id: str):
    """
    Async implementation of the match generation logic.
    """
    target_id = uuid.UUID(user_id)
    
    async with async_session_maker() as session:
        # Fetch the target profile
        result = await session.execute(
            select(UserProfile).where(UserProfile.user_id == target_id)
        )
        target_profile = result.scalar_one_or_none()
        
        if not target_profile:
            logger.error(f"UserProfile not found for user_id={user_id}")
            return
            
        # Fetch all other completed profiles
        # Note: In production, this would be heavily optimized with vector indexing
        # or spatial queries, but per specs we do an exhaustive scan for MVP
        candidates_result = await session.execute(
            select(UserProfile)
            .where(UserProfile.user_id != target_id)
        )
        candidates = candidates_result.scalars().all()
        
        matches_created = 0
        
        for candidate in candidates:
            # Generate scores (returns None if hard filters fail)
            match_data = generate_composite_match(target_profile, candidate)
            
            if match_data:
                # Check if a match already exists between these two
                # Order doesn't matter, but we store smaller ID as user1
                u1_id, u2_id = sorted([target_id, candidate.user_id])
                
                existing_match_res = await session.execute(
                    select(Match).where(
                        Match.user1_id == u1_id,
                        Match.user2_id == u2_id
                    )
                )
                existing_match = existing_match_res.scalar_one_or_none()
                
                if existing_match:
                    # Update scores if we re-ran the matching
                    existing_match.score_composite = match_data["score_composite"]
                    existing_match.score_ocean = match_data["score_ocean"]
                    existing_match.score_attachment = match_data["score_attachment"]
                    existing_match.score_values = match_data["score_values"]
                    existing_match.rationale = match_data["rationale"]
                else:
                    # Create new match entry
                    new_match = Match(
                        user1_id=u1_id,
                        user2_id=u2_id,
                        status="pending",
                        score_composite=match_data["score_composite"],
                        score_ocean=match_data["score_ocean"],
                        score_attachment=match_data["score_attachment"],
                        score_values=match_data["score_values"],
                        rationale=match_data["rationale"]
                    )
                    session.add(new_match)
                
                matches_created += 1
                
        await session.commit()
        logger.info(f"Generated {matches_created} matches for user_id={user_id}")


@shared_task(name="app.tasks.generate_matches_for_user")
def generate_matches_for_user(user_id: str):
    """
    Celery task to compute composite compatibility against all active profiles.
    Called when a user completes their assessment or processes a payment.
    """
    # Run the async logic in a synchronous wrapper for Celery
    loop = asyncio.get_event_loop()
    loop.run_until_complete(_generate_matches_async(user_id))
    return f"Completed matching for {user_id}"
