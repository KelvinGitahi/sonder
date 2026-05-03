/**
 * Email verification holding screen (AUTH-2).
 *
 * Shown after registration. If a token is in the URL query params,
 * it auto-verifies. Otherwise shows a waiting message.
 */

import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { authApi } from "../api";

export function VerificationScreen() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"waiting" | "verifying" | "success" | "error">(
    token ? "verifying" : "waiting"
  );
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!token) return;

    authApi
      .verifyEmail(token)
      .then(() => {
        setStatus("success");
        setTimeout(() => navigate("/login"), 2000);
      })
      .catch((err) => {
        setStatus("error");
        setErrorMessage(
          err?.response?.data?.detail || "Verification failed. The link may have expired."
        );
      });
  }, [token, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center space-y-6">
        {/* Icon */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          {status === "success" ? (
            <svg
              className="h-10 w-10 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          ) : status === "error" ? (
            <svg
              className="h-10 w-10 text-destructive"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              className="h-10 w-10 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          )}
        </div>

        {/* Status-dependent content */}
        {status === "waiting" && (
          <>
            <h1 className="text-2xl font-bold text-foreground font-display">
              Check your email
            </h1>
            <p className="text-muted-foreground leading-relaxed">
              We've sent a verification link to your email address.
              Click the link to verify your account and begin the assessment.
            </p>
            <p className="text-xs text-muted-foreground/60">
              Didn't receive it? Check your spam folder or contact support.
            </p>
          </>
        )}

        {status === "verifying" && (
          <>
            <h1 className="text-2xl font-bold text-foreground font-display">
              Verifying your email…
            </h1>
            <div className="flex justify-center">
              <svg
                className="h-6 w-6 animate-spin text-primary"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
            </div>
          </>
        )}

        {status === "success" && (
          <>
            <h1 className="text-2xl font-bold text-foreground font-display">
              Email verified!
            </h1>
            <p className="text-muted-foreground">
              Redirecting you to sign in…
            </p>
          </>
        )}

        {status === "error" && (
          <>
            <h1 className="text-2xl font-bold text-foreground font-display">
              Verification failed
            </h1>
            <p className="text-destructive text-sm">{errorMessage}</p>
            <button
              onClick={() => navigate("/login")}
              className="mt-4 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90"
            >
              Go to Sign In
            </button>
          </>
        )}
      </div>
    </div>
  );
}
