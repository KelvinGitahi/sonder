"""
Email service using Resend for transactional email.

Handles: verification emails, password reset emails, payment confirmation.
"""

import logging

from app.core.config import settings

logger = logging.getLogger(__name__)


async def send_verification_email(email: str, token: str) -> bool:
    """
    Send an email verification link to a newly registered user.
    Returns True if sent successfully, False otherwise.
    """
    verification_url = f"{settings.FRONTEND_URL}/verify-email?token={token}"

    if not settings.RESEND_API_KEY:
        # DECISION: In development without a configured email provider,
        # log the verification URL instead of failing silently.
        logger.warning(
            f"RESEND_API_KEY not configured. Verification URL: {verification_url}"
        )
        return True

    try:
        import resend

        resend.api_key = settings.RESEND_API_KEY

        resend.Emails.send(
            {
                "from": "Sonder <noreply@sonder.app>",
                "to": [email],
                "subject": "Verify your Sonder account",
                "html": f"""
                <div style="font-family: 'Inter', sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
                    <h1 style="color: #6d28d9; font-size: 28px; margin-bottom: 16px;">Welcome to Sonder</h1>
                    <p style="color: #555; font-size: 16px; line-height: 1.6;">
                        Thanks for signing up. Please verify your email address to begin the assessment.
                    </p>
                    <a href="{verification_url}"
                       style="display: inline-block; background: #6d28d9; color: white; padding: 14px 32px;
                              border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 24px;">
                        Verify Email
                    </a>
                    <p style="color: #999; font-size: 13px; margin-top: 32px;">
                        If you didn't create a Sonder account, you can safely ignore this email.
                    </p>
                </div>
                """,
            }
        )
        return True
    except Exception as e:
        logger.error(f"Failed to send verification email to {email}: {e}")
        return False


async def send_password_reset_email(email: str, token: str) -> bool:
    """
    Send a password reset link.
    """
    reset_url = f"{settings.FRONTEND_URL}/reset-password?token={token}"

    if not settings.RESEND_API_KEY:
        logger.warning(
            f"RESEND_API_KEY not configured. Password reset URL: {reset_url}"
        )
        return True

    try:
        import resend

        resend.api_key = settings.RESEND_API_KEY

        resend.Emails.send(
            {
                "from": "Sonder <noreply@sonder.app>",
                "to": [email],
                "subject": "Reset your Sonder password",
                "html": f"""
                <div style="font-family: 'Inter', sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
                    <h1 style="color: #6d28d9; font-size: 28px; margin-bottom: 16px;">Password Reset</h1>
                    <p style="color: #555; font-size: 16px; line-height: 1.6;">
                        You requested a password reset for your Sonder account.
                        Click the button below to set a new password.
                    </p>
                    <a href="{reset_url}"
                       style="display: inline-block; background: #6d28d9; color: white; padding: 14px 32px;
                              border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 24px;">
                        Reset Password
                    </a>
                    <p style="color: #999; font-size: 13px; margin-top: 32px;">
                        This link expires in 1 hour. If you didn't request this, you can safely ignore it.
                    </p>
                </div>
                """,
            }
        )
        return True
    except Exception as e:
        logger.error(f"Failed to send password reset email to {email}: {e}")
        return False


async def send_payment_confirmation_email(email: str, amount: float, currency: str) -> bool:
    """
    Send payment confirmation receipt (PAY-3).
    """
    if not settings.RESEND_API_KEY:
        logger.warning(f"RESEND_API_KEY not configured. Payment confirmed for {email}")
        return True

    try:
        import resend

        resend.api_key = settings.RESEND_API_KEY

        resend.Emails.send(
            {
                "from": "Sonder <noreply@sonder.app>",
                "to": [email],
                "subject": "Sonder — Payment Confirmed",
                "html": f"""
                <div style="font-family: 'Inter', sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
                    <h1 style="color: #6d28d9; font-size: 28px; margin-bottom: 16px;">Payment Confirmed</h1>
                    <p style="color: #555; font-size: 16px; line-height: 1.6;">
                        Your one-time payment of <strong>{amount:.2f} {currency.upper()}</strong> has been processed.
                    </p>
                    <p style="color: #555; font-size: 16px; line-height: 1.6;">
                        Your matches are now being prepared. You'll receive your curated shortlist shortly.
                    </p>
                    <p style="color: #999; font-size: 13px; margin-top: 32px;">
                        Thank you for choosing depth over volume.
                    </p>
                </div>
                """,
            }
        )
        return True
    except Exception as e:
        logger.error(f"Failed to send payment confirmation to {email}: {e}")
        return False
