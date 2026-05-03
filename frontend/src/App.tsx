import { Routes, Route } from "react-router-dom";
import { RegisterForm, LoginForm, VerificationScreen, ProtectedRoute } from "@/features/auth";
import { AssessmentLayout, BlockA, BlockB, BlockC, BlockD, BlockE } from "@/features/assessment";
import { MatchesDashboard, MatchProfile } from "@/features/matches";
import { ChatInterface } from "@/features/chat";
import { PaymentScreen } from "@/features/payment";

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-foreground font-display">Sonder</h1>
            <p className="mt-3 text-lg text-muted-foreground">Depth over volume.</p>
          </div>
        </div>
      } />
      <Route path="/register" element={<RegisterForm />} />
      <Route path="/login" element={<LoginForm />} />
      <Route path="/verify-email" element={<VerificationScreen />} />

      {/* Protected routes — assessment required */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AssessmentLayout />}>
          <Route path="/onboarding/block-a" element={<BlockA />} />
          <Route path="/onboarding/block-b" element={<BlockB />} />
          <Route path="/onboarding/block-c" element={<BlockC />} />
          <Route path="/onboarding/block-d" element={<BlockD />} />
          <Route path="/onboarding/block-e" element={<BlockE />} />
        </Route>
      </Route>

      {/* Protected routes — payment step */}
      <Route element={<ProtectedRoute requireAssessment />}>
        <Route path="/payment" element={<PaymentScreen />} />
      </Route>

      {/* Protected routes — payment required for match access */}
      <Route element={<ProtectedRoute requireAssessment requirePayment />}>
        <Route path="/matches" element={<MatchesDashboard />} />
        <Route path="/matches/:id" element={<MatchProfile />} />
        <Route path="/chat" element={<div className="pt-8"><ChatInterface /></div>} />
      </Route>
    </Routes>
  );
}

export default App;
