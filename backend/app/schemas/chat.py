"""
Chat schemas for Stream SDK integration.
"""

from pydantic import BaseModel


class ChatTokenResponse(BaseModel):
    user_id: str
    token: str
    stream_api_key: str
