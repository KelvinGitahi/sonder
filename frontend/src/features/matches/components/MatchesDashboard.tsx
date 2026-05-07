import { Link } from "react-router-dom";
import { useMatches } from "../hooks/useMatches";
import { usePreviews } from "../hooks/usePreviews";

export function MatchesDashboard() {
  const { data: matches, isLoading } = useMatches();
  const { data: previews } = usePreviews();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-primary/20 rounded-full" />
          <div className="absolute top-0 left-0 w-20 h-20 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="font-display font-bold text-lg tracking-widest text-primary animate-pulse uppercase">
          Synthesizing Connections
        </p>
      </div>
    );
  }

  if (!matches || matches.length === 0) {
    return (
      <div className="space-y-16 py-12 animate-in fade-in duration-1000">
        <div className="text-center space-y-6 max-w-2xl mx-auto">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-3xl glass-card rotate-12">
            <svg className="h-10 w-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          </div>
          <h2 className="text-5xl font-display font-black leading-tight">Your shortlist is in<br />the <span className="text-primary italic font-serif font-normal">lab</span>.</h2>
          <p className="text-xl text-muted-foreground leading-relaxed">
            We're running deep compatibility analysis across 3.2m data points. 
            This is deliberate — quality over volume. You'll be notified when your shortlist is ready.
          </p>
          <div className="flex items-center justify-center gap-3 py-2">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-background bg-secondary shimmer" />
              ))}
            </div>
            <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
              Estimated: 14 hours
            </span>
          </div>
        </div>

        {previews && previews.length > 0 && (
          <div className="space-y-8">
            <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.4em] text-center">
              A glimpse of your potential pool
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {previews.map((p, idx) => (
                <div
                  key={p.id}
                  className="glass-card rounded-[2.5rem] overflow-hidden group hover:scale-[1.02] transition-all duration-500 animate-in fade-in slide-in-from-bottom-8"
                  style={{ animationDelay: `${idx * 150}ms` }}
                >
                  <div className="h-56 bg-secondary relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent z-10" />
                    <div className="absolute inset-0 flex items-center justify-center text-8xl font-black text-white/5 select-none blur-sm group-hover:blur-0 transition-all duration-700">
                      {p.display_name?.charAt(0) ?? "?"}
                    </div>
                    <div className="absolute top-6 right-6 z-20 glass px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border-white/20">
                      ?% Compatible
                    </div>
                  </div>
                  <div className="p-8 space-y-4">
                    <div className="space-y-1">
                      <div className="h-6 w-32 bg-white/5 rounded shimmer" />
                      <div className="h-4 w-24 bg-white/5 rounded shimmer" />
                    </div>
                    <div className="pt-4 border-t border-white/5">
                      <p className="text-[10px] font-black text-primary uppercase tracking-widest">
                        Profile Hidden
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-12 py-12 animate-in fade-in duration-1000">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-display font-black tracking-tight">Your Shortlist</h1>
          <p className="text-xl text-muted-foreground">Profound alignment, curated for depth.</p>
        </div>
        <div className="glass px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest border-white/10">
          {matches.length} Deep Connections
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {matches.map((match, idx) => (
          <Link
            key={match.id}
            to={`/matches/${match.id}`}
            className="group glass-card rounded-[3rem] overflow-hidden hover:shadow-[0_0_50px_rgba(139,92,246,0.15)] transition-all duration-700 animate-in fade-in slide-in-from-bottom-12"
            style={{ animationDelay: `${idx * 200}ms` }}
          >
            <div className="grid grid-cols-1 md:grid-cols-5 h-full">
              <div className="md:col-span-2 h-64 md:h-full bg-secondary relative flex items-center justify-center overflow-hidden border-r border-white/5">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent z-10" />
                <span className="text-9xl font-display font-black text-white/5 filter blur-lg group-hover:blur-md group-hover:scale-110 transition-all duration-1000">
                  {match.target_profile.display_name?.charAt(0) || "?"}
                </span>
                
                <div className="absolute bottom-6 left-6 z-20 glass px-4 py-2 rounded-2xl flex items-center gap-2 border-white/20">
                  <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                  <span className="text-sm font-black tracking-tight">{Math.round(match.score_composite)}% Match</span>
                </div>
              </div>

              <div className="md:col-span-3 p-10 space-y-8 flex flex-col justify-center">
                <div className="space-y-2">
                  <h3 className="text-3xl font-display font-bold flex items-baseline gap-3">
                    {match.target_profile.display_name || "Anonymous"}
                    {match.target_profile.age && (
                      <span className="text-lg text-muted-foreground font-normal">{match.target_profile.age}</span>
                    )}
                  </h3>
                  {match.target_profile.city && (
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
                      {match.target_profile.city}{match.target_profile.country ? `, ${match.target_profile.country}` : ""}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Values</p>
                    <p className="text-xl font-display font-bold text-accent">{Math.round(match.score_values)}%</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Attachment</p>
                    <p className="text-xl font-display font-bold text-primary">{Math.round(match.score_attachment)}%</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/5">
                  <p className="text-sm text-muted-foreground italic font-serif leading-relaxed line-clamp-2">
                    "{match.rationale}"
                  </p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
