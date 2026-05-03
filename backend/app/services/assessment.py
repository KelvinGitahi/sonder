"""
Assessment business logic service.
"""

import uuid
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status

from app.models.user import User
from app.models.profile import AssessmentProgress, UserProfile, ValueEntry
from app.schemas.assessment import (
    BlockARequest, BlockBRequest, BlockCRequest, BlockDRequest, BlockERequest
)
from app.matching.ocean_derivation import derive_ocean_scores
from app.matching.attachment_derivation import derive_attachment_and_style


class AssessmentService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_or_create_progress(self, user_id: uuid.UUID) -> AssessmentProgress:
        result = await self.db.execute(select(AssessmentProgress).where(AssessmentProgress.user_id == user_id))
        progress = result.scalar_one_or_none()
        
        if not progress:
            progress = AssessmentProgress(user_id=user_id)
            self.db.add(progress)
            await self.db.flush()
            
        return progress

    async def update_block_a(self, user_id: uuid.UUID, payload: BlockARequest):
        progress = await self.get_or_create_progress(user_id)
        progress.block_a_data = payload.model_dump()
        progress.block_a_completed = True
        progress.current_block = "B"
        return progress

    async def update_block_b(self, user_id: uuid.UUID, payload: BlockBRequest):
        progress = await self.get_or_create_progress(user_id)
        progress.block_b_data = payload.model_dump()
        progress.block_b_completed = True
        progress.current_block = "C"
        return progress

    async def update_block_c(self, user_id: uuid.UUID, payload: BlockCRequest):
        progress = await self.get_or_create_progress(user_id)
        progress.block_c_data = payload.model_dump()
        progress.block_c_completed = True
        progress.current_block = "D"
        return progress

    async def update_block_d(self, user_id: uuid.UUID, payload: BlockDRequest):
        progress = await self.get_or_create_progress(user_id)
        progress.block_d_data = payload.model_dump()
        progress.block_d_completed = True
        progress.current_block = "E"
        return progress

    async def update_block_e(self, user_id: uuid.UUID, payload: BlockERequest):
        progress = await self.get_or_create_progress(user_id)
        progress.block_e_data = payload.model_dump()
        progress.block_e_completed = True
        progress.current_block = "COMPLETE"
        return progress

    async def submit_assessment(self, user_id: uuid.UUID) -> UserProfile:
        """
        Processes the completed assessment blocks and compiles them into
        a finalized UserProfile.
        """
        progress = await self.get_or_create_progress(user_id)
        if not progress.is_complete:
            raise ValueError("All blocks must be completed before submission.")
            
        # Get the User
        result = await self.db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one()

        # Derive OCEAN
        ocean_scores = derive_ocean_scores(
            progress.block_a_data.get("selected_adjectives", []),
            progress.block_a_data.get("ideal_adjectives", [])
        )

        # Derive Attachment & Style
        attach_style = derive_attachment_and_style(progress.block_b_data.get("scenario_responses", {}))

        # Get existing profile (created on registration)
        prof_result = await self.db.execute(select(UserProfile).where(UserProfile.user_id == user_id))
        profile = prof_result.scalar_one()

        # Update profile with derived data
        profile.ocean_openness = ocean_scores["O"]
        profile.ocean_conscientiousness = ocean_scores["C"]
        profile.ocean_extraversion = ocean_scores["E"]
        profile.ocean_agreeableness = ocean_scores["A"]
        profile.ocean_neuroticism = ocean_scores["N"]
        
        profile.attachment_anxiety = attach_style["anxiety"]
        profile.attachment_avoidance = attach_style["avoidance"]
        
        profile.conflict_response = attach_style["conflict_response"]
        profile.communication_directness = attach_style["communication_directness"]
        profile.repair_tendency = attach_style["repair_tendency"]
        profile.criticism_pattern = attach_style["criticism_pattern"]

        # Block C: Values
        block_c = progress.block_c_data or {}
        # Clear existing values first
        await self.db.execute(ValueEntry.__table__.delete().where(ValueEntry.profile_id == profile.id))
        
        top5 = block_c.get("ranked_top_5", [])
        profile.values_ranked_top5 = top5
        
        for v_data in block_c.get("values", []):
            try:
                rank = top5.index(v_data["dimension"]) + 1
            except ValueError:
                rank = None
                
            val_entry = ValueEntry(
                profile_id=profile.id,
                dimension=v_data["dimension"],
                self_importance=v_data["self_importance"],
                partner_importance=v_data["partner_importance"],
                rank_position=rank
            )
            self.db.add(val_entry)

        # Block D: Lifestyle
        block_d = progress.block_d_data or {}
        profile.relationship_structure = block_d.get("relationship_structure")
        profile.wants_children = block_d.get("wants_children")
        profile.has_children = block_d.get("has_children", False)
        profile.open_to_relocation = block_d.get("open_to_relocation", False)
        profile.religiosity = block_d.get("religiosity", 0)
        profile.relationship_pace = block_d.get("relationship_pace")
        profile.living_style = block_d.get("living_style")
        profile.geographic_preference = block_d.get("geographic_preference")
        profile.city = block_d.get("city")
        profile.country = block_d.get("country")
        
        dealbreakers = []
        l_dealbreakers = block_d.get("lifestyle_dealbreakers", {})
        for key, is_dealbreaker in l_dealbreakers.items():
            if is_dealbreaker:
                dealbreakers.append(key)
        profile.dealbreakers = dealbreakers
        profile.lifestyle_dealbreakers = l_dealbreakers

        # Block E: Bio
        block_e = progress.block_e_data or {}
        profile.bio_responses = block_e.get("bio_responses", {})

        # Mark user as having completed the assessment
        user.has_completed_assessment = True
        
        await self.db.flush()
        return profile
