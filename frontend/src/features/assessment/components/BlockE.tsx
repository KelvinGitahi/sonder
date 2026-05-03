import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSaveBlock } from "../hooks/useAssessment";

const PROMPTS = [
  { key: "p1", text: "What's something you believe that most people in your life would disagree with?" },
  { key: "p2", text: "Describe a version of an ordinary Tuesday that would make you happy." },
  { key: "p3", text: "What does someone get wrong about you when they first meet you?" },
  { key: "p4", text: "What are you not willing to compromise on in a relationship — and have you always known that?" }
];

export function BlockE() {
  const [responses, setResponses] = useState<Record<string, string>>({});
  const { saveBlockE, submit } = useSaveBlock();
  const navigate = useNavigate();

  const handleNext = async () => {
    // 1. Save Block E
    await saveBlockE.mutateAsync({ bio_responses: responses });
    // 2. Submit the whole assessment
    await submit.mutateAsync(undefined, {
      onSuccess: () => navigate("/payment") // Redirects to payment per PRD
    });
  };

  const allAnswered = PROMPTS.every(p => responses[p.key] && responses[p.key].trim().length > 10);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-display font-bold">In your own words</h2>
        <p className="text-muted-foreground text-lg">
          These answers are analyzed for consistency and shared with your matches. Be authentic.
        </p>
      </div>

      <div className="space-y-6">
        {PROMPTS.map((prompt) => (
          <div key={prompt.key} className="space-y-3">
            <label className="font-medium text-foreground block">
              {prompt.text}
            </label>
            <textarea
              className="w-full h-32 p-4 bg-card border border-input rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent resize-none text-foreground placeholder:text-muted-foreground"
              placeholder="Write your answer here..."
              value={responses[prompt.key] || ""}
              onChange={(e) => setResponses(prev => ({ ...prev, [prompt.key]: e.target.value }))}
            />
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-4 border-t border-border mt-8">
        <button
          onClick={handleNext}
          disabled={!allAnswered || saveBlockE.isPending || submit.isPending}
          className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {submit.isPending ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Finalizing...
            </>
          ) : "Complete Assessment"}
        </button>
      </div>
    </div>
  );
}
