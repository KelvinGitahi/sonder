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
    <div className="flex min-h-screen items-center justify-center bg-background px-6 selection:bg-primary/30">
      <div className="w-full max-w-md text-center space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        {/* Header */}
        <div className="space-y-4">
          <Link to="/" className="text-2xl font-display font-black tracking-tighter">SONDER</Link>
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] glass-card shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-primary/10 animate-pulse" />
            {status === "success" ? (
              <svg className="h-10 w-10 text-primary relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            ) : status === "error" ? (
              <svg className="h-10 w-10 text-destructive relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-10 w-10 text-primary relative z-10 animate-float" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            )}
          </div>
        </div>

        {/* Status-dependent content */}
        <div className="space-y-6">
          {status === "waiting" && (
            <>
              <h1 className="text-4xl font-display font-black tracking-tight text-foreground">
                Verify Identity.
              </h1>
              <p className="text-muted-foreground leading-relaxed">
                We've dispatched a verification signal to your email address. 
                Confirm your digital presence to begin the assessment.
              </p>
              <div className="pt-4">
                <button onClick={() => window.location.reload()} className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline">
                  Resend Signal
                </button>
              </div>
            </>
          )}

          {status === "verifying" && (
            <>
              <h1 className="text-4xl font-display font-black tracking-tight text-foreground">
                Decrypting Signal...
              </h1>
              <div className="flex justify-center pt-4">
                <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
              </div>
            </>
          )}

          {status === "success" && (
            <>
              <h1 className="text-4xl font-display font-black tracking-tight text-foreground">
                Identity Verified.
              </h1>
              <p className="text-muted-foreground">
                Syncing with central registry...
              </p>
            </>
          )}

          {status === "error" && (
            <>
              <h1 className="text-4xl font-display font-black tracking-tight text-foreground">
                Signal Corrupted.
              </h1>
              <p className="text-destructive font-medium text-sm">{errorMessage}</p>
              <button
                onClick={() => navigate("/login")}
                className="btn-premium w-full mt-4"
              >
                Return to Login
              </button>
            </>
          )}
        </div>

        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-30">
          Encrypted Verification Protocol v2.4
        </p>
      </div>
    </div>
  );
}
