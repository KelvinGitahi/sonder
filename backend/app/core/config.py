"""
Sonder application settings.

All environment-sensitive values are loaded from environment variables.
Never hardcode secrets, API keys, or database URLs.
"""

from pydantic_settings import BaseSettings
from pydantic import Field


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    # --- Application ---
    APP_NAME: str = "Sonder"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # --- Database ---
    DATABASE_URL: str = Field(
        default="postgresql+asyncpg://sonder_user:sonder_dev_pass@localhost:5432/sonder",
        description="Async PostgreSQL connection string (asyncpg driver)",
    )

    # --- Redis ---
    REDIS_URL: str = Field(
        default="redis://localhost:6379/0",
        description="Redis connection for Celery broker and result cache",
    )

    # --- JWT Authentication ---
    JWT_SECRET: str = Field(
        default="CHANGE-ME-IN-PRODUCTION",
        description="Secret key for signing JWT tokens",
    )
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30

    # --- External Services ---
    ANTHROPIC_API_KEY: str = Field(
        default="",
        description="Anthropic API key for LLM reasoning layer",
    )
    STRIPE_SECRET_KEY: str = Field(
        default="",
        description="Stripe secret key for payment processing",
    )
    STRIPE_WEBHOOK_SECRET: str = Field(
        default="",
        description="Stripe webhook signing secret for event verification",
    )
    RESEND_API_KEY: str = Field(
        default="",
        description="Resend API key for transactional email",
    )
    STREAM_API_KEY: str = Field(
        default="",
        description="Stream Chat API key",
    )
    STREAM_API_SECRET: str = Field(
        default="",
        description="Stream Chat API secret",
    )

    # --- Frontend ---
    FRONTEND_URL: str = Field(
        default="http://localhost:5173",
        description="Frontend URL for CORS and email links",
    )

    # --- Matching Engine ---
    LLM_CACHE_TTL_HOURS: int = 24
    SHORTLIST_SIZE: int = 5
    COMPOSITE_SCORE_THRESHOLD: float = 0.50
    LLM_MODIFIER_MIN: float = -0.20
    LLM_MODIFIER_MAX: float = 0.25
    LLM_CONFIDENCE_THRESHOLD: float = 0.5
    MATCH_SLOT_DELAY_HOURS: int = 24

    # --- OCEAN Weights (constants — not user-configurable) ---
    OCEAN_WEIGHT: float = 0.50
    ATTACHMENT_WEIGHT: float = 0.25
    VALUES_WEIGHT: float = 0.25

    # --- Revealed Preference Caps ---
    REVEALED_PREFERENCE_CAP: float = 0.20

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "case_sensitive": True,
    }


settings = Settings()
