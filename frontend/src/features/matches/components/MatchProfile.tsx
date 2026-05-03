import { useParams, useNavigate } from "react-router-dom";
import { useMatchDetail, useRevealMatch } from "../hooks/useMatches";

export function MatchProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: match, isLoading, isError } = useMatchDetail(id as string);
  const revealMatch = useRevealMatch();

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <svg className="h-8 w-8 animate-spin text-primary" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  if (isError || !match) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <p className="text-destructive font-medium">Failed to load match profile.</p>
        <button onClick={() => navigate("/matches")} className="text-primary hover:underline">
          Return to matches
        </button>
      </div>
    );
  }

  const handleReveal = () => {
    revealMatch.mutate(match.id);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Back button */}
      <button 
        onClick={() => navigate("/matches")}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Shortlist
      </button>

      {/* Header Profile Card */}
      <div className="bg-card rounded-3xl border border-border overflow-hidden shadow-xl shadow-primary/5">
        <div className="h-64 bg-secondary relative">
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10" />
          {/* Mock photo area */}
          {!match.has_been_revealed && (
            <div className="absolute inset-0 z-20 backdrop-blur-2xl bg-background/40 flex flex-col items-center justify-center space-y-4">
              <svg className="w-12 h-12 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <button 
                onClick={handleReveal}
                disabled={revealMatch.isPending}
                className="bg-primary text-primary-foreground px-6 py-2 rounded-full font-semibold hover:bg-primary/90 transition-all shadow-lg"
              >
                {revealMatch.isPending ? "Revealing..." : "Reveal Full Profile (1 Credit)"}
              </button>
            </div>
          )}
        </div>
        
        <div className="p-8 relative z-30 -mt-16">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-4xl font-display font-bold text-foreground">
                {match.target_profile.display_name || "Anonymous"}
                {match.target_profile.age && <span className="text-muted-foreground font-normal ml-3">{match.target_profile.age}</span>}
              </h1>
              {match.target_profile.city && (
                <p className="text-lg text-muted-foreground mt-2 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {match.target_profile.city}{match.target_profile.country ? `, ${match.target_profile.country}` : ""}
                </p>
              )}
            </div>
            
            <div className="text-center bg-background/50 border border-border backdrop-blur-md rounded-2xl p-4 min-w-[120px]">
              <div className="text-3xl font-bold text-accent">{Math.round(match.score_composite)}%</div>
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-1">Match</div>
            </div>
          </div>
        </div>
      </div>

      {/* Rationale Banner */}
      <div className="bg-primary/10 border border-primary/20 rounded-2xl p-6 text-primary flex gap-4">
        <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <div>
          <h3 className="font-bold mb-1">Why you matched</h3>
          <p className="text-primary/80">{match.rationale}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column - Stats */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
            <h3 className="font-display font-bold text-xl border-b border-border pb-4">Alignment</h3>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-muted-foreground font-medium">Core Values</span>
                  <span className="font-bold">{Math.round(match.score_values)}%</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-accent rounded-full" style={{ width: `${match.score_values}%` }} />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-muted-foreground font-medium">Attachment</span>
                  <span className="font-bold">{Math.round(match.score_attachment)}%</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${match.score_attachment}%` }} />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-muted-foreground font-medium">Personality (OCEAN)</span>
                  <span className="font-bold">{Math.round(match.score_ocean)}%</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-foreground rounded-full" style={{ width: `${match.score_ocean}%` }} />
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
            <h3 className="font-display font-bold text-xl border-b border-border pb-4">Their Top Values</h3>
            <div className="flex flex-wrap gap-2">
              {match.target_values_top5.map(val => (
                <span key={val} className="bg-secondary text-secondary-foreground text-xs font-semibold px-3 py-1.5 rounded-full">
                  {val}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Bio */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-2xl p-8 space-y-8">
            <h3 className="font-display font-bold text-2xl border-b border-border pb-4">In their own words</h3>
            
            {match.has_been_revealed ? (
              <div className="space-y-8">
                {Object.entries(match.target_bio_responses).map(([key, response]) => (
                  <div key={key} className="space-y-3">
                    {/* Note: in a real app, map the key to the actual prompt text from Block E data */}
                    <h4 className="font-medium text-primary">Prompt {key}</h4>
                    <p className="text-lg leading-relaxed text-foreground/90 whitespace-pre-wrap font-serif">
                      "{response}"
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
                <svg className="w-12 h-12 text-muted-foreground/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <p className="text-muted-foreground text-lg max-w-sm">
                  Their bio responses are hidden. Reveal this profile to read their answers.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
