import { Routes, Route } from "react-router-dom";
import { RegisterForm, LoginForm, VerificationScreen, ProtectedRoute } from "@/features/auth";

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
        {/* Onboarding routes will be added in Step 3 */}
      </Route>

      {/* Protected routes — payment required for match access */}
      <Route element={<ProtectedRoute requireAssessment requirePayment />}>
        {/* Match routes will be added in Step 5 */}
      </Route>
    </Routes>
  );
}

export default App;
