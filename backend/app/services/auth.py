"""
Authentication business logic.

Handles registration, login, token management, email verification,
and password reset. All database operations use async sessions.
"""

import secrets
import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    verify_password,
    decode_token,
)
from app.models.user import User, UserSession
from app.services.email import send_verification_email, send_password_reset_email


class AuthService:
    """Authentication service — stateless, operates on injected sessions."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def register(self, email: str, password: str, display_name: str) -> User:
        """
        Register a new user (AUTH-1).
        Sends verification email. User cannot access assessment until verified (AUTH-2).
        """
        # Check for existing user
        result = await self.db.execute(select(User).where(User.email == email))
        existing = result.scalar_one_or_none()
        if existing:
            raise ValueError("An account with this email already exists.")

        # Create user
        verification_token = secrets.token_urlsafe(32)
        user = User(
            email=email,
            hashed_password=hash_password(password),
            email_verification_token=verification_token,
            is_email_verified=False,
        )
        self.db.add(user)
        await self.db.flush()

        # Create profile stub with display name
        from app.models.profile import UserProfile

        profile = UserProfile(
            user_id=user.id,
            display_name=display_name,
        )
        self.db.add(profile)

        # Send verification email
        await send_verification_email(email, verification_token)

        return user

    async def verify_email(self, token: str) -> User:
        """
        Verify a user's email address (AUTH-2).
        Must be verified before assessment access is granted.
        """
        result = await self.db.execute(
            select(User).where(User.email_verification_token == token)
        )
        user = result.scalar_one_or_none()

        if not user:
            raise ValueError("Invalid or expired verification token.")

        if user.is_email_verified:
            raise ValueError("Email is already verified.")

        user.is_email_verified = True
        user.email_verification_token = None
        return user

    async def login(self, email: str, password: str) -> tuple[User, str, str]:
        """
        Authenticate user and return JWT tokens (AUTH-3).
        Returns (user, access_token, refresh_token).
        """
        result = await self.db.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()

        if not user or not verify_password(password, user.hashed_password):
            raise ValueError("Invalid email or password.")

        if not user.is_active:
            raise ValueError("Account is deactivated.")

        # Create tokens
        access_token = create_access_token(str(user.id))
        refresh_token = create_refresh_token(str(user.id))

        # Store refresh token in user_sessions (AUTH-5: session persistence)
        session = UserSession(
            user_id=user.id,
            refresh_token_hash=hash_password(refresh_token),
            expires_at=datetime.now(timezone.utc)
            + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        )
        self.db.add(session)

        return user, access_token, refresh_token

    async def refresh_tokens(self, refresh_token: str) -> tuple[str, str]:
        """
        Rotate refresh token (AUTH-3).
        Old token is revoked; new access + refresh tokens issued.
        """
        # Decode to get user_id
        try:
            payload = decode_token(refresh_token)
            if payload.get("type") != "refresh":
                raise ValueError("Invalid token type.")
            user_id = payload.get("sub")
        except Exception:
            raise ValueError("Invalid or expired refresh token.")

        # Find matching active session
        result = await self.db.execute(
            select(UserSession).where(
                UserSession.user_id == uuid.UUID(user_id),
                UserSession.is_revoked == False,  # noqa: E712
                UserSession.expires_at > datetime.now(timezone.utc),
            )
        )
        sessions = result.scalars().all()

        # Verify the refresh token against stored hashes
        valid_session = None
        for session in sessions:
            if verify_password(refresh_token, session.refresh_token_hash):
                valid_session = session
                break

        if not valid_session:
            raise ValueError("Invalid or expired refresh token.")

        # Revoke old session
        valid_session.is_revoked = True

        # Create new tokens
        new_access_token = create_access_token(user_id)
        new_refresh_token = create_refresh_token(user_id)

        # Store new refresh token
        new_session = UserSession(
            user_id=uuid.UUID(user_id),
            refresh_token_hash=hash_password(new_refresh_token),
            expires_at=datetime.now(timezone.utc)
            + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        )
        self.db.add(new_session)

        return new_access_token, new_refresh_token

    async def request_password_reset(self, email: str) -> None:
        """
        Initiate password reset flow (AUTH-4).
        Always returns success to prevent email enumeration.
        """
        result = await self.db.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()

        if not user:
            # Don't reveal whether email exists
            return

        reset_token = secrets.token_urlsafe(32)
        user.password_reset_token = reset_token
        user.password_reset_expires = datetime.now(timezone.utc) + timedelta(hours=1)

        await send_password_reset_email(email, reset_token)

    async def confirm_password_reset(self, token: str, new_password: str) -> None:
        """
        Complete password reset with token (AUTH-4).
        """
        result = await self.db.execute(
            select(User).where(User.password_reset_token == token)
        )
        user = result.scalar_one_or_none()

        if not user:
            raise ValueError("Invalid or expired reset token.")

        if (
            user.password_reset_expires is None
            or user.password_reset_expires < datetime.now(timezone.utc)
        ):
            raise ValueError("Reset token has expired. Please request a new one.")

        user.hashed_password = hash_password(new_password)
        user.password_reset_token = None
        user.password_reset_expires = None

        # Revoke all existing sessions (security best practice)
        sessions_result = await self.db.execute(
            select(UserSession).where(
                UserSession.user_id == user.id,
                UserSession.is_revoked == False,  # noqa: E712
            )
        )
        for session in sessions_result.scalars().all():
            session.is_revoked = True
