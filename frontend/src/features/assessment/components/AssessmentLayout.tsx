import { Outlet, useLocation } from "react-router-dom";
import { useAssessmentProgress } from "../hooks/useAssessment";

const BLOCKS = [
  { id: "A", path: "/onboarding/block-a", label: "Traits" },
  { id: "B", path: "/onboarding/block-b", label: "Scenarios" },
  { id: "C", path: "/onboarding/block-c", label: "Values" },
  { id: "D", path: "/onboarding/block-d", label: "Lifestyle" },
  { id: "E", path: "/onboarding/block-e", label: "Bio" },
];

export function AssessmentLayout() {
  const { data: progress, isLoading } = useAssessmentProgress();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const currentIndex = BLOCKS.findIndex((b) => b.path === location.pathname);

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 selection:bg-primary/30">
      {/* Top Nav / Progress Bar */}
      <header className="sticky top-0 z-50 py-8 px-6">
        <div className="mx-auto max-w-2xl glass rounded-3xl p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-sm font-black uppercase tracking-[0.3em] text-white">Assessment Journey</h1>
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
              Phase {currentIndex + 1} of 5
            </span>
          </div>
          
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden flex gap-1">
            {BLOCKS.map((block, idx) => {
              const isActive = location.pathname === block.path;
              const isPast = idx < currentIndex;
              
              return (
                <div 
                  key={block.id}
                  className={`h-full flex-1 transition-all duration-700
                    ${isActive ? 'bg-primary shadow-[0_0_15px_rgba(139,92,246,0.5)]' : isPast ? 'bg-primary/40' : 'bg-white/5'}
                  `}
                />
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-2xl px-6 pt-4 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <Outlet />
      </main>
    </div>
  );
}
