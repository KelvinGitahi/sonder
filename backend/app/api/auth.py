"""
Authentication API routes.

POST /api/auth/register      — AUTH-1
POST /api/auth/verify-email  — AUTH-2
POST /api/auth/login         — AUTH-3
POST /api/auth/refresh       — AUTH-3 (token rotation)
POST /api/auth/reset-password/request  — AUTH-4 (initiate)
POST /api/auth/reset-password/confirm  — AUTH-4 (complete)
GET  /api/auth/me            — Current user info
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.auth import (
    LoginRequest,
    LoginResponse,
    MessageResponse,
    PasswordResetConfirmSchema,
    PasswordResetRequestSchema,
    PasswordResetResponse,
    RefreshRequest,
    RefreshResponse,
    RegisterRequest,
    RegisterResponse,
    UserBasicInfo,
    VerifyEmailRequest,
    VerifyEmailResponse,
)
from app.services.auth import AuthService


router = APIRouter(prefix="/api/auth", tags=["authentication"])


@router.post(
    "/register",
    response_model=RegisterResponse,
    status_code=status.HTTP_201_CREATED,
)
async def register(payload: RegisterRequest, db: AsyncSession = Depends(get_db)):
    """Register a new user account. Sends verification email."""
    service = AuthService(db)
    try:
        user = await service.register(
            email=payload.email,
            password=payload.password,
            display_name=payload.display_name,
        )
        return RegisterResponse(id=str(user.id), email=user.email)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))


@router.post("/verify-email", response_model=VerifyEmailResponse)
async def verify_email(
    payload: VerifyEmailRequest, db: AsyncSession = Depends(get_db)
):
    """Verify email address with token from verification email."""
    service = AuthService(db)
    try:
        await service.verify_email(token=payload.token)
        return VerifyEmailResponse()
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(e)
        )


@router.post("/login", response_model=LoginResponse)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    """Authenticate and receive JWT access + refresh tokens."""
    service = AuthService(db)
    try:
        user, access_token, refresh_token = await service.login(
            email=payload.email,
            password=payload.password,
        )
        return LoginResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            user=UserBasicInfo(
                id=str(user.id),
                email=user.email,
                display_name=user.profile.display_name if user.profile else None,
                is_email_verified=user.is_email_verified,
                has_completed_assessment=user.has_completed_assessment,
                has_paid=user.has_paid,
            ),
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e)
        )


@router.post("/refresh", response_model=RefreshResponse)
async def refresh_tokens(
    payload: RefreshRequest, db: AsyncSession = Depends(get_db)
):
    """Rotate refresh token. Old token is revoked, new pair issued."""
    service = AuthService(db)
    try:
        access_token, refresh_token = await service.refresh_tokens(
            refresh_token=payload.refresh_token
        )
        return RefreshResponse(
            access_token=access_token,
            refresh_token=refresh_token,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e)
        )


@router.post("/reset-password/request", response_model=PasswordResetResponse)
async def request_password_reset(
    payload: PasswordResetRequestSchema, db: AsyncSession = Depends(get_db)
):
    """Initiate password reset. Always returns success to prevent email enumeration."""
    service = AuthService(db)
    await service.request_password_reset(email=payload.email)
    return PasswordResetResponse(
        message="If an account with that email exists, a reset link has been sent."
    )


@router.post("/reset-password/confirm", response_model=PasswordResetResponse)
async def confirm_password_reset(
    payload: PasswordResetConfirmSchema, db: AsyncSession = Depends(get_db)
):
    """Complete password reset with token and new password."""
    service = AuthService(db)
    try:
        await service.confirm_password_reset(
            token=payload.token,
            new_password=payload.new_password,
        )
        return PasswordResetResponse(message="Password has been reset successfully.")
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(e)
        )


@router.get("/me", response_model=UserBasicInfo)
async def get_current_user_info(user: User = Depends(get_current_user)):
    """Get current authenticated user info."""
    return UserBasicInfo(
        id=str(user.id),
        email=user.email,
        display_name=user.profile.display_name if user.profile else None,
        is_email_verified=user.is_email_verified,
        has_completed_assessment=user.has_completed_assessment,
        has_paid=user.has_paid,
    )
