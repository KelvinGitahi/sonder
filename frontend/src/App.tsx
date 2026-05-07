import { Routes, Route } from "react-router-dom";
import { RegisterForm, LoginForm, VerificationScreen, ProtectedRoute } from "@/features/auth";
import { AssessmentLayout, BlockA, BlockB, BlockC, BlockD, BlockE } from "@/features/assessment";
import { MatchesDashboard, MatchProfile } from "@/features/matches";
import { ChatInterface } from "@/features/chat";
import { PaymentScreen } from "@/features/payment";

import { AdminDashboard } from "@/features/admin";
import { ProfileEdit } from "@/features/profile";
import { AppShell } from "@/components/AppShell";

import { LandingPage } from "@/features/marketing/LandingPage";
import { PrivacyPolicy, TermsOfService } from "@/features/marketing/LegalPages";
import { SettingsPage } from "@/features/settings/SettingsPage";

function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/register" element={<RegisterForm />} />
      <Route path="/login" element={<LoginForm />} />
      <Route path="/verify-email" element={<VerificationScreen />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/terms" element={<TermsOfService />} />

      {/* Onboarding (no shell — full focus) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AssessmentLayout />}>
          <Route path="/onboarding/block-a" element={<BlockA />} />
          <Route path="/onboarding/block-b" element={<BlockB />} />
          <Route path="/onboarding/block-c" element={<BlockC />} />
          <Route path="/onboarding/block-d" element={<BlockD />} />
          <Route path="/onboarding/block-e" element={<BlockE />} />
        </Route>
      </Route>

      {/* Payment step (no shell) */}
      <Route element={<ProtectedRoute requireAssessment />}>
        <Route path="/payment" element={<PaymentScreen />} />
      </Route>

      {/* App shell — authenticated + paid */}
      <Route element={<ProtectedRoute requireAssessment requirePayment />}>
        <Route element={<AppShell />}>
          <Route path="/matches" element={<MatchesDashboard />} />
          <Route path="/matches/:id" element={<MatchProfile />} />
          <Route path="/chat" element={<ChatInterface />} />
          <Route path="/profile/edit" element={<ProfileEdit />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      {/* Admin (shell, admin-only guard handled by redirect in useAuth) */}
      <Route element={<ProtectedRoute requireAssessment requirePayment />}>
        <Route element={<AppShell />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
