import { Link } from "react-router-dom";
import { useMatches } from "../hooks/useMatches";

export function MatchesDashboard() {
  const { data: matches, isLoading } = useMatches();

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
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center space-y-4">
        <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center">
          <svg className="h-8 w-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </div>
        <h2 className="text-2xl font-display font-bold">No matches yet</h2>
        <p className="text-muted-foreground max-w-sm">
          We're analyzing our database to find your most compatible connections. 
          This process focuses on depth and takes time. We'll notify you when your shortlist is ready.
        </p>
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
