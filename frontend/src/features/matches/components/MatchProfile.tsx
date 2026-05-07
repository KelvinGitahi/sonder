import { useParams, useNavigate } from "react-router-dom";
import { useMatchDetail, useRevealMatch } from "../hooks/useMatches";

export function MatchProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: match, isLoading, isError } = useMatchDetail(id as string);
  const revealMatch = useRevealMatch();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (isError || !match) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-6">
        <h2 className="text-3xl font-display font-bold">Signal Lost</h2>
        <p className="text-muted-foreground">This profile is currently unavailable.</p>
        <button onClick={() => navigate("/matches")} className="btn-glass">
          Return to Shortlist
        </button>
      </div>
    );
  }

  const handleReveal = () => {
    revealMatch.mutate(match.id);
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-12 duration-1000 pb-24">
      {/* Navigation */}
      <button 
        onClick={() => navigate("/matches")}
        className="group flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-all"
      >
        <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Shortlist
      </button>

      {/* Hero Header */}
      <div className="relative glass-card rounded-[3.5rem] overflow-hidden min-h-[400px] flex items-end p-12">
        <div className="absolute inset-0 bg-secondary relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent z-10" />
          <div className="absolute inset-0 flex items-center justify-center text-[20rem] font-display font-black text-white/5 select-none blur-2xl">
            {match.target_profile.display_name?.charAt(0) ?? "?"}
          </div>
          
          {!match.has_been_revealed && (
            <div className="absolute inset-0 z-20 backdrop-blur-[60px] bg-background/20 flex flex-col items-center justify-center space-y-8 p-6 text-center">
              <div className="w-20 h-20 glass rounded-3xl flex items-center justify-center text-primary shadow-2xl">
                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-display font-bold">Encrypted Identity</h2>
                <p className="text-muted-foreground max-w-sm">Reveal the full psychometric story and bio of this match.</p>
              </div>
              <button 
                onClick={handleReveal}
                disabled={revealMatch.isPending}
                className="btn-premium"
              >
                {revealMatch.isPending ? "Decrypting..." : "Reveal Identity (1 Credit)"}
              </button>
            </div>
          )}
        </div>
        
        <div className="relative z-30 w-full flex flex-col md:flex-row justify-between items-end gap-8">
          <div className="space-y-4">
            <h1 className="text-6xl md:text-8xl font-display font-black tracking-tight leading-none">
              {match.target_profile.display_name || "Anonymous"}
              {match.target_profile.age && <span className="text-4xl text-muted-foreground font-normal ml-6">{match.target_profile.age}</span>}
            </h1>
            {match.target_profile.city && (
              <p className="text-xl text-muted-foreground font-medium uppercase tracking-widest flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-primary" />
                {match.target_profile.city}{match.target_profile.country ? `, ${match.target_profile.country}` : ""}
              </p>
            )}
          </div>
          
          <div className="glass px-8 py-6 rounded-[2rem] border-white/10 text-center min-w-[180px]">
            <div className="text-5xl font-display font-black text-accent tracking-tighter">{Math.round(match.score_composite)}%</div>
            <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mt-2">Harmonic Index</div>
          </div>
        </div>
      </div>

      {/* Rationale & Insight */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1 space-y-12">
          <div className="glass-card rounded-[2.5rem] p-10 space-y-10">
            <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.4em] border-b border-white/5 pb-6">Alignment Matrix</h3>
            
            <div className="space-y-8">
              <div className="space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Core Values</span>
                  <span className="text-lg font-display font-bold text-accent">{Math.round(match.score_values)}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-accent rounded-full" style={{ width: `${match.score_values}%` }} />
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Attachment</span>
                  <span className="text-lg font-display font-bold text-primary">{Math.round(match.score_attachment)}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${match.score_attachment}%` }} />
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Personality</span>
                  <span className="text-lg font-display font-bold text-white">{Math.round(match.score_ocean)}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-white rounded-full" style={{ width: `${match.score_ocean}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-[2.5rem] p-10 space-y-8">
            <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.4em] border-b border-white/5 pb-6">Value Markers</h3>
            <div className="flex flex-wrap gap-2">
              {match.target_values_top5.map(val => (
                <span key={val} className="glass px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest border-white/10">
                  {val}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-12">
          {/* Rationale */}
          <div className="bg-primary/5 border border-primary/20 rounded-[2.5rem] p-10 flex gap-8">
            <div className="hidden md:flex w-16 h-16 glass rounded-3xl items-center justify-center text-primary shrink-0">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="space-y-3">
              <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">Strategic Rationale</h3>
              <p className="text-2xl font-serif italic text-primary/90 leading-snug">
                "{match.rationale}"
              </p>
            </div>
          </div>

          {/* Bio Sections */}
          <div className="glass-card rounded-[3rem] p-12 md:p-16 space-y-20">
            <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.4em] text-center border-b border-white/5 pb-12">
              The Qualitative Perspective
            </h3>
            
            {match.has_been_revealed ? (
              <div className="space-y-24">
                {Object.entries(match.target_bio_responses).map(([key, response]) => (
                  <div key={key} className="space-y-8">
                    <div className="flex items-center gap-4">
                      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">Response Marker</span>
                      <div className="h-[1px] flex-1 bg-white/5" />
                    </div>
                    <p className="text-3xl md:text-4xl font-serif leading-[1.3] text-foreground/95 whitespace-pre-wrap italic">
                      "{response}"
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
                <div className="text-5xl font-serif italic text-muted-foreground/20 select-none">
                  Encrypted Narrative
                </div>
                <p className="text-muted-foreground text-lg max-w-sm">
                  The depth of their story is preserved until the reveal.
                </p>
              </div>
            )}
          </div>
          
          <div className="flex justify-center pt-8">
            <Link 
              to="/chat" 
              className={`btn-premium px-12 py-5 text-lg ${!match.has_been_revealed && "opacity-20 pointer-events-none grayscale"}`}
            >
              Initialize Connection
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
