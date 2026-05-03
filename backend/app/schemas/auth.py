"""
Authentication Pydantic schemas.

All endpoints have typed request/response schemas — no untyped dicts
in route signatures (code quality standard).
"""

from pydantic import BaseModel, EmailStr, Field


# --- Registration (AUTH-1) ---

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    display_name: str = Field(min_length=1, max_length=128)


class RegisterResponse(BaseModel):
    id: str
    email: str
    message: str = "Registration successful. Please check your email to verify your account."


# --- Email Verification (AUTH-2) ---

class VerifyEmailRequest(BaseModel):
    token: str


class VerifyEmailResponse(BaseModel):
    message: str = "Email verified successfully."


# --- Login (AUTH-3) ---

class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: "UserBasicInfo"


class UserBasicInfo(BaseModel):
    id: str
    email: str
    display_name: str | None = None
    is_email_verified: bool
    has_completed_assessment: bool
    has_paid: bool

    model_config = {"from_attributes": True}


# --- Token Refresh (AUTH-3) ---

class RefreshRequest(BaseModel):
    refresh_token: str


class RefreshResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


# --- Password Reset (AUTH-4) ---

class PasswordResetRequestSchema(BaseModel):
    """Request to initiate password reset — sends email."""
    email: EmailStr


class PasswordResetConfirmSchema(BaseModel):
    """Confirm password reset with token and new password."""
    token: str
    new_password: str = Field(min_length=8, max_length=128)


class PasswordResetResponse(BaseModel):
    message: str


# --- Generic ---

class MessageResponse(BaseModel):
    message: str
