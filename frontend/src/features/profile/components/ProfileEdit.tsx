import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { profileApi } from "../api";
import { USER_QUERY_KEY } from "@/features/auth/hooks/useAuth";

const BIO_PROMPTS: Record<string, string> = {
  depth_statement: "What does depth mean to you in a relationship?",
  challenge_growth: "Describe a challenge that fundamentally changed you.",
  ideal_sunday: "Walk me through your ideal Sunday.",
  controversial_truth: "A belief you hold that most people disagree with.",
  relationship_vision: "What does your ideal relationship look like in five years?",
};

export function ProfileEdit() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile", "me"],
    queryFn: profileApi.getMyProfile,
  });

  const [displayName, setDisplayName] = useState("");
  const [bioResponses, setBioResponses] = useState<Record<string, string>>({});
  const [isPaused, setIsPaused] = useState(false);

  // Sync form state once profile loads
  const [initialised, setInitialised] = useState(false);
  if (profile && !initialised) {
    setDisplayName(profile.display_name ?? "");
    setBioResponses(profile.bio_responses ?? {});
    setIsPaused(profile.is_paused);
    setInitialised(true);
  }

  const mutation = useMutation({
    mutationFn: profileApi.updateMyProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", "me"] });
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
      navigate("/matches");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      display_name: displayName,
      bio_responses: bioResponses,
      is_paused: isPaused,
    });
  };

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

  return (
    <div className="max-w-3xl mx-auto space-y-12 py-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
      <div className="space-y-2">
        <h1 className="text-5xl font-display font-black tracking-tight">Edit Profile</h1>
        <p className="text-xl text-muted-foreground">
          Refine your signal to the collective.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        {/* Identity Card */}
        <div className="glass-card rounded-[2.5rem] p-10 space-y-8">
          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] border-b border-white/5 pb-6">Core Identity</h3>
          
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-lg font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              placeholder="Your public handle"
            />
          </div>
        </div>

        {/* Narrative Sections */}
        <div className="glass-card rounded-[3rem] p-10 md:p-12 space-y-12">
          <div className="space-y-2">
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] border-b border-white/5 pb-6">The Qualitative Narrative</h3>
            <p className="text-sm text-muted-foreground italic leading-relaxed">
              These open-ended reflections are what your matches read after the reveal. 
              Be intentional. Be profound.
            </p>
          </div>
          
          <div className="space-y-12">
            {Object.entries(BIO_PROMPTS).map(([key, prompt]) => (
              <div key={key} className="space-y-4">
                <label className="text-sm font-bold text-foreground block">{prompt}</label>
                <textarea
                  rows={4}
                  value={bioResponses[key] ?? ""}
                  onChange={(e) =>
                    setBioResponses((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  className="w-full rounded-3xl border border-white/10 bg-white/3 px-6 py-6 text-lg font-serif italic focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
                  placeholder="Reflect here..."
                />
              </div>
            ))}
          </div>
        </div>

        {/* Status & Integrity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-card rounded-[2.5rem] p-8 space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-bold">Privacy Mode</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Pause Visibility</p>
              </div>
              <button
                type="button"
                onClick={() => setIsPaused((v) => !v)}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 ${
                  isPaused ? "bg-primary shadow-[0_0_15px_rgba(139,92,246,0.5)]" : "bg-white/10"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-300 ${
                    isPaused ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="glass-card rounded-[2.5rem] p-8 bg-accent/5 border-accent/20">
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-2xl bg-accent/20 flex items-center justify-center text-accent shrink-0">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-accent">Scores Locked</p>
                <p className="text-[10px] text-accent/60 leading-tight uppercase tracking-widest">
                  Psychometric traits are immutable after verification.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-6 pt-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 btn-glass"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="flex-1 btn-premium"
          >
            {mutation.isPending ? "Syncing..." : "Sync Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
