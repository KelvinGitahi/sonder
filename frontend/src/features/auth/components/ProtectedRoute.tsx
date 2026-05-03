import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

interface ProtectedRouteProps {
  requireAssessment?: boolean;
  requirePayment?: boolean;
}

export function ProtectedRoute({
  requireAssessment = false,
  requirePayment = false,
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <svg className="h-8 w-8 animate-spin text-primary" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  if (!user.is_email_verified) return <Navigate to="/verify-email" replace />;
  if (requireAssessment && !user.has_completed_assessment) return <Navigate to="/onboarding/block-a" replace />;
  if (requirePayment && !user.has_paid) return <Navigate to="/payment" replace />;

  return <Outlet />;
}
