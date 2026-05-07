"""
Authentication Pydantic schemas.
"""

from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    display_name: str = Field(min_length=1, max_length=128)


class RegisterResponse(BaseModel):
    id: str
    email: str
    message: str = "Registration successful. Please check your email to verify your account."


class VerifyEmailRequest(BaseModel):
    token: str


class VerifyEmailResponse(BaseModel):
    message: str = "Email verified successfully."


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserBasicInfo(BaseModel):
    id: str
    email: str
    display_name: str | None = None
    is_email_verified: bool
    has_completed_assessment: bool
    has_paid: bool
    is_admin: bool = False

    model_config = {"from_attributes": True}


class LoginResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserBasicInfo


class RefreshRequest(BaseModel):
    refresh_token: str


class RefreshResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class PasswordResetRequestSchema(BaseModel):
    email: EmailStr


class PasswordResetConfirmSchema(BaseModel):
    token: str
    new_password: str = Field(min_length=8, max_length=128)


class PasswordResetResponse(BaseModel):
    message: str


class MessageResponse(BaseModel):
    message: str
