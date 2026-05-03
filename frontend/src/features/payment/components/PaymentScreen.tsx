import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { useAuth, USER_QUERY_KEY } from "@/features/auth/hooks/useAuth";

export function PaymentScreen() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleMockPayment = async () => {
    setIsProcessing(true);
    try {
      // Mocking payment for MVP / Step 7 Final Verification
      // A real integration would use Stripe Elements and call a backend endpoint
      // to record the payment and trigger the match generation task.
      
      // In a real scenario, this endpoint would verify the Stripe payment intent
      // and update the user's has_paid status to true.
      // Since this is a stub, we will just update the user state directly if we could,
      // but we need a backend endpoint. Since no specific payment endpoint was requested
      // for the stub, we'll simulate the state update locally for the demo flow.
      
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing
      
      // Update local query cache to simulate payment success
      if (user) {
        queryClient.setQueryData(USER_QUERY_KEY, {
          ...user,
          has_paid: true
        });
      }
      
      navigate("/matches");
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 space-y-8 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-3xl font-display font-bold">Unlock Your Matches</h1>
          <p className="text-muted-foreground">
            Your psychometric profile is complete. Make a one-time payment to process your compatibility algorithms and unlock your curated shortlist.
          </p>
        </div>

        <div className="bg-secondary/50 rounded-xl p-6 border border-border">
          <div className="flex justify-between items-center mb-4">
            <span className="font-medium text-foreground">Sonder Lifetime Access</span>
            <span className="text-xl font-bold text-foreground">£50.00</span>
          </div>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <svg className="w-5 h-5 text-accent shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Exhaustive psychometric compatibility scoring</span>
            </li>
            <li className="flex items-start gap-2">
              <svg className="w-5 h-5 text-accent shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Access to all future highly-compatible matches</span>
            </li>
            <li className="flex items-start gap-2">
              <svg className="w-5 h-5 text-accent shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Secure, encrypted messaging channel</span>
            </li>
          </ul>
        </div>

        <button
          onClick={handleMockPayment}
          disabled={isProcessing}
          className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold text-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isProcessing ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-primary-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
              </svg>
              Processing...
            </>
          ) : (
            "Pay £50.00 to Unlock"
          )}
        </button>
        
        <p className="text-xs text-center text-muted-foreground flex items-center justify-center gap-1.5">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          Payments secured by Stripe
        </p>
      </div>
    </div>
  );
}
