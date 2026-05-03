"""
Chat API routes for Stream integration.
"""

import logging
from fastapi import APIRouter, Depends, HTTPException, status
from stream_chat import StreamChat

from app.core.config import settings
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.chat import ChatTokenResponse

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/chat", tags=["chat"])

@router.get("/token", response_model=ChatTokenResponse)
async def get_chat_token(user: User = Depends(get_current_user)):
    """
    Generate a Stream Chat token for the authenticated user.
    """
    if not settings.STREAM_API_KEY or not settings.STREAM_API_SECRET:
        # For local dev without Stream configured, return mock data to prevent crashes
        logger.warning("Stream API credentials not configured. Returning mock token.")
        return ChatTokenResponse(
            user_id=str(user.id),
            token="mock_token_for_dev_only",
            stream_api_key="mock_key"
        )
        
    try:
        # Initialize Stream client
        client = StreamChat(
            api_key=settings.STREAM_API_KEY, 
            api_secret=settings.STREAM_API_SECRET
        )
        
        # Create token (no expiration required by default for Stream)
        user_id_str = str(user.id)
        token = client.create_token(user_id_str)
        
        return ChatTokenResponse(
            user_id=user_id_str,
            token=token,
            stream_api_key=settings.STREAM_API_KEY
        )
        
    except Exception as e:
        logger.error(f"Failed to generate Stream token: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to initialize chat services."
        )
