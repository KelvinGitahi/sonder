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
        <svg className="h-8 w-8 animate-spin text-primary" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  const currentIndex = BLOCKS.findIndex((b) => b.path === location.pathname);

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* Top Nav / Progress Bar */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container mx-auto max-w-3xl px-4 py-4">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-xl font-display font-bold">Sonder Assessment</h1>
            <span className="text-sm font-medium text-muted-foreground">
              Block {currentIndex + 1} of 5
            </span>
          </div>
          
          <div className="h-2 w-full bg-secondary rounded-full overflow-hidden flex">
            {BLOCKS.map((block, idx) => {
              const isActive = location.pathname === block.path;
              const isPast = idx < currentIndex;
              
              return (
                <div 
                  key={block.id}
                  className={`h-full flex-1 border-r border-background last:border-0 transition-colors duration-300
                    ${isActive ? 'bg-primary' : isPast ? 'bg-primary/50' : 'bg-transparent'}
                  `}
                />
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="container mx-auto max-w-3xl px-4 pt-8">
        <Outlet />
      </main>
    </div>
  );
}
