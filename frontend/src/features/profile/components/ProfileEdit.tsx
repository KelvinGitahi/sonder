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
    <div className="max-w-2xl mx-auto space-y-10 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold">Edit Profile</h1>
        <p className="text-muted-foreground mt-1">
          Update how you appear to your matches.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Display name */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Display Name</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="How you'll appear to matches"
          />
        </div>

        {/* Bio prompts */}
        <div className="space-y-5">
          <div>
            <h2 className="text-base font-semibold">Your Story</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              These open-ended answers help matches get to know you.
            </p>
          </div>
          {Object.entries(BIO_PROMPTS).map(([key, prompt]) => (
            <div key={key} className="space-y-1.5">
              <label className="text-sm font-medium text-muted-foreground">{prompt}</label>
              <textarea
                rows={3}
                value={bioResponses[key] ?? ""}
                onChange={(e) =>
                  setBioResponses((prev) => ({ ...prev, [key]: e.target.value }))
                }
                className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          ))}
        </div>

        {/* Locked notice */}
        <div className="rounded-xl border border-border bg-secondary/40 p-4 space-y-1">
          <p className="text-sm font-medium">Psychometric scores are locked</p>
          <p className="text-xs text-muted-foreground">
            Your OCEAN traits, attachment scores, and core values cannot be edited after
            submission. This preserves the integrity of your compatibility scores.
          </p>
        </div>

        {/* Pause toggle */}
        <div className="flex items-center justify-between rounded-xl border border-border p-4">
          <div>
            <p className="text-sm font-medium">Pause profile</p>
            <p className="text-xs text-muted-foreground">You won't appear in anyone's match pool while paused.</p>
          </div>
          <button
            type="button"
            onClick={() => setIsPaused((v) => !v)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              isPaused ? "bg-primary" : "bg-border"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                isPaused ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-secondary transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-60"
          >
            {mutation.isPending ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
