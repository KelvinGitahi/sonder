import { Link } from "react-router-dom";
import { useMatches } from "../hooks/useMatches";
import { usePreviews } from "../hooks/usePreviews";

export function MatchesDashboard() {
  const { data: matches, isLoading } = useMatches();
  const { data: previews } = usePreviews();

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

  if (!matches || matches.length === 0) {
    return (
      <div className="space-y-10 animate-in fade-in duration-500">
        <div className="text-center space-y-3 py-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <svg className="h-7 w-7 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <h2 className="text-2xl font-display font-bold">Your matches are being prepared</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            We're running deep compatibility analysis across our database. This is deliberate —
            quality over volume. You'll be notified when your shortlist is ready.
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground pt-2">
            <span className="inline-block h-2 w-2 rounded-full bg-accent animate-pulse" />
            Estimated: within 24 hours
          </div>
        </div>

        {previews && previews.length > 0 && (
          <div className="space-y-4">
            <p className="text-sm font-medium text-muted-foreground text-center uppercase tracking-wider">
              A glimpse of who's in your pool
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {previews.map((p) => (
                <div
                  key={p.id}
                  className="bg-card border border-border rounded-2xl overflow-hidden opacity-80"
                >
                  <div className="h-32 bg-secondary flex items-center justify-center relative">
                    <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
                    <span className="text-3xl blur-sm select-none z-10">
                      {p.display_name?.charAt(0) ?? "?"}
                    </span>
                    <div className="absolute top-3 right-3 bg-background/70 backdrop-blur rounded-full px-2.5 py-0.5 text-xs font-bold border border-border">
                      ?% Match
                    </div>
                  </div>
                  <div className="p-4 space-y-1">
                    <p className="font-semibold font-display blur-sm select-none">
                      {p.display_name ?? "Someone"}
                    </p>
                    {p.city && (
                      <p className="text-xs text-muted-foreground">
                        {p.city}{p.country ? `, ${p.country}` : ""}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground italic blur-sm select-none">
                      Bio and details revealed after matching...
                    </p>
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
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-display font-bold">Your Matches</h1>
          <p className="text-muted-foreground mt-2">
            Curated connections based on profound psychological alignment.
          </p>
        </div>
        <div className="text-sm font-medium text-muted-foreground">
          {matches.length} active
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {matches.map((match) => (
          <Link 
            key={match.id} 
            to={`/matches/${match.id}`}
            className="group block bg-card rounded-2xl border border-border overflow-hidden hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/5"
          >
            {/* Visual Header / Placeholder for photo */}
            <div className="h-48 bg-secondary relative flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10" />
              <div className="text-center z-20 translate-y-4 group-hover:translate-y-2 transition-transform">
                <span className="text-4xl filter blur-sm group-hover:blur-0 transition-all duration-500">
                  {match.target_profile.display_name?.charAt(0) || "?"}
                </span>
              </div>
              
              {/* Compatibility Badge */}
              <div className="absolute top-4 right-4 z-20 bg-background/80 backdrop-blur-md rounded-full px-3 py-1 border border-border flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <span className="text-sm font-bold">{Math.round(match.score_composite)}% Match</span>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-xl font-bold font-display flex items-center gap-2">
                  {match.target_profile.display_name || "Anonymous"}
                  {match.target_profile.age && <span className="text-muted-foreground font-normal">{match.target_profile.age}</span>}
                </h3>
                {match.target_profile.city && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {match.target_profile.city}{match.target_profile.country ? `, ${match.target_profile.country}` : ""}
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Core Values</span>
                  <span className="font-medium text-accent">{Math.round(match.score_values)}%</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Attachment</span>
                  <span className="font-medium text-primary">{Math.round(match.score_attachment)}%</span>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground line-clamp-2 italic">
                  "{match.rationale}"
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
