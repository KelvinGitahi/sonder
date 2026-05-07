import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth, USER_QUERY_KEY } from "@/features/auth/hooks/useAuth";

export function PaymentScreen() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleMockPayment = async () => {
    setIsProcessing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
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
    <div className="min-h-screen bg-background flex items-center justify-center p-6 selection:bg-primary/30">
      <div className="max-w-2xl w-full space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <div className="text-center space-y-6">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-3xl glass-card rotate-12 mb-4">
            <svg className="w-10 h-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-5xl md:text-6xl font-display font-black tracking-tight leading-none">
            Unlock the <span className="text-primary italic font-serif font-normal">Shortlist</span>.
          </h1>
          <p className="text-xl text-muted-foreground max-w-lg mx-auto leading-relaxed">
            Your assessment is complete. To preserve the integrity of our match pool, 
            Sonder requires a one-time lifetime membership fee.
          </p>
        </div>

        <div className="glass-card rounded-[3rem] overflow-hidden flex flex-col md:flex-row shadow-[0_0_100px_rgba(0,0,0,0.5)]">
          <div className="flex-1 p-10 md:p-12 space-y-8">
            <div className="space-y-2">
              <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.4em]">Membership</h3>
              <p className="text-3xl font-display font-bold">Lifetime Access</p>
            </div>
            
            <ul className="space-y-6">
              {[
                "Strategic psychometric alignment analysis",
                "Curated shortlists (Depth over volume)",
                "Encrypted profile reveals",
                "Secure end-to-end messaging"
              ].map(item => (
                <li key={item} className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
                  <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          
          <div className="w-full md:w-72 bg-white/5 p-10 md:p-12 flex flex-col justify-center items-center text-center space-y-8 border-l border-white/5">
            <div className="space-y-1">
              <div className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">One-time fee</div>
              <div className="text-6xl font-display font-black text-white tracking-tighter">£50</div>
            </div>
            
            <button
              onClick={handleMockPayment}
              disabled={isProcessing}
              className="btn-premium w-full text-base py-5"
            >
              {isProcessing ? "Processing..." : "Initialize Access"}
            </button>
            
            <div className="flex items-center gap-2 opacity-30 grayscale pointer-events-none">
              <span className="text-[10px] font-black tracking-widest uppercase">Secured by Stripe</span>
            </div>
          </div>
        </div>
        
        <p className="text-center text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] opacity-40">
          No recurring fees. No data selling. Ever.
        </p>
      </div>
    </div>
  );
}
