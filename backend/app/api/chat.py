"""
Chat API routes for Stream integration.
Token generation uses python-jose directly (HS256) — no stream-chat SDK required.
Stream Chat tokens are plain JWTs: header={typ,alg} payload={user_id} signed with API secret.
"""

import logging
from jose import jwt
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.config import settings
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.chat import ChatTokenResponse

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/chat", tags=["chat"])


def _mint_stream_token(user_id: str, api_secret: str) -> str:
    """
    Generate a Stream Chat–compatible JWT.
    Spec: HS256, header typ=JWT, payload user_id only (no exp by default).
    """
    return jwt.encode(
        {"user_id": user_id},
        api_secret,
        algorithm="HS256",
    )


@router.get("/token", response_model=ChatTokenResponse)
async def get_chat_token(user: User = Depends(get_current_user)):
    """
    Generate a Stream Chat token for the authenticated user.
    """
    if not settings.STREAM_API_KEY or not settings.STREAM_API_SECRET:
        logger.warning("Stream API credentials not configured. Returning mock token.")
        return ChatTokenResponse(
            user_id=str(user.id),
            token="mock_token_for_dev_only",
            stream_api_key="mock_key",
        )

    try:
        user_id_str = str(user.id)
        token = _mint_stream_token(user_id_str, settings.STREAM_API_SECRET)
        return ChatTokenResponse(
            user_id=user_id_str,
            token=token,
            stream_api_key=settings.STREAM_API_KEY,
        )

    except Exception as e:
        logger.error(f"Failed to generate Stream token: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to initialize chat services.",
        )
