"""
Assessment API routes.

GET   /api/assessment/progress
PATCH /api/assessment/block/a
PATCH /api/assessment/block/b
PATCH /api/assessment/block/c
PATCH /api/assessment/block/d
PATCH /api/assessment/block/e
POST  /api/assessment/submit
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.assessment import (
    AssessmentProgressResponse,
    AssessmentSubmitResponse,
    BlockARequest,
    BlockBRequest,
    BlockCRequest,
    BlockDRequest,
    BlockERequest,
)
from app.services.assessment import AssessmentService


router = APIRouter(prefix="/api/assessment", tags=["assessment"])


@router.get("/progress", response_model=AssessmentProgressResponse)
async def get_progress(
    user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)
):
    """Get the current user's assessment progress."""
    service = AssessmentService(db)
    progress = await service.get_or_create_progress(user.id)
    return AssessmentProgressResponse(
        current_block=progress.current_block,
        block_a_completed=progress.block_a_completed,
        block_b_completed=progress.block_b_completed,
        block_c_completed=progress.block_c_completed,
        block_d_completed=progress.block_d_completed,
        block_e_completed=progress.block_e_completed,
        is_complete=progress.is_complete,
    )


@router.patch("/block/a", response_model=AssessmentProgressResponse)
async def update_block_a(
    payload: BlockARequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Save Block A (Traits) progress."""
    service = AssessmentService(db)
    progress = await service.update_block_a(user.id, payload)
    return AssessmentProgressResponse(
        current_block=progress.current_block,
        block_a_completed=progress.block_a_completed,
        block_b_completed=progress.block_b_completed,
        block_c_completed=progress.block_c_completed,
        block_d_completed=progress.block_d_completed,
        block_e_completed=progress.block_e_completed,
        is_complete=progress.is_complete,
    )


@router.patch("/block/b", response_model=AssessmentProgressResponse)
async def update_block_b(
    payload: BlockBRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Save Block B (Scenarios) progress."""
    service = AssessmentService(db)
    progress = await service.update_block_b(user.id, payload)
    return AssessmentProgressResponse(
        current_block=progress.current_block,
        block_a_completed=progress.block_a_completed,
        block_b_completed=progress.block_b_completed,
        block_c_completed=progress.block_c_completed,
        block_d_completed=progress.block_d_completed,
        block_e_completed=progress.block_e_completed,
        is_complete=progress.is_complete,
    )


@router.patch("/block/c", response_model=AssessmentProgressResponse)
async def update_block_c(
    payload: BlockCRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Save Block C (Values) progress."""
    service = AssessmentService(db)
    progress = await service.update_block_c(user.id, payload)
    return AssessmentProgressResponse(
        current_block=progress.current_block,
        block_a_completed=progress.block_a_completed,
        block_b_completed=progress.block_b_completed,
        block_c_completed=progress.block_c_completed,
        block_d_completed=progress.block_d_completed,
        block_e_completed=progress.block_e_completed,
        is_complete=progress.is_complete,
    )


@router.patch("/block/d", response_model=AssessmentProgressResponse)
async def update_block_d(
    payload: BlockDRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Save Block D (Lifestyle) progress."""
    service = AssessmentService(db)
    progress = await service.update_block_d(user.id, payload)
    return AssessmentProgressResponse(
        current_block=progress.current_block,
        block_a_completed=progress.block_a_completed,
        block_b_completed=progress.block_b_completed,
        block_c_completed=progress.block_c_completed,
        block_d_completed=progress.block_d_completed,
        block_e_completed=progress.block_e_completed,
        is_complete=progress.is_complete,
    )


@router.patch("/block/e", response_model=AssessmentProgressResponse)
async def update_block_e(
    payload: BlockERequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Save Block E (Bio) progress."""
    service = AssessmentService(db)
    progress = await service.update_block_e(user.id, payload)
    return AssessmentProgressResponse(
        current_block=progress.current_block,
        block_a_completed=progress.block_a_completed,
        block_b_completed=progress.block_b_completed,
        block_c_completed=progress.block_c_completed,
        block_d_completed=progress.block_d_completed,
        block_e_completed=progress.block_e_completed,
        is_complete=progress.is_complete,
    )


@router.post("/submit", response_model=AssessmentSubmitResponse)
async def submit_assessment(
    user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)
):
    """Submit the completed assessment to finalize the UserProfile."""
    service = AssessmentService(db)
    try:
        await service.submit_assessment(user.id)
        return AssessmentSubmitResponse()
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(e)
        )
