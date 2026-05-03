import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSaveBlock } from "../hooks/useAssessment";

const SCENARIOS = [
  {
    key: "q1_cancel_plans",
    text: "Your partner cancels plans last-minute for the third time this month. They apologise but give no explanation. What do you do?",
    options: [
      { id: "A", text: "Bring it up directly that evening." },
      { id: "B", text: "Let it go, but I'm tracking this." },
      { id: "C", text: "Message asking if everything is okay between us." },
      { id: "D", text: "Assume they need space and wait." },
      { id: "E", text: "Withdraw emotionally without saying why." }
    ]
  },
  {
    key: "q2_disagreement",
    text: "During a heated disagreement about finances, your partner walks out of the room. Your immediate reaction is:",
    options: [
      { id: "A", text: "Follow them to resolve it right now." },
      { id: "B", text: "Give them time, then revisit the topic calmly." },
      { id: "C", text: "Feel relieved the argument stopped and avoid bringing it up." },
      { id: "D", text: "Worry they are thinking about leaving the relationship." },
      { id: "E", text: "Get angry and leave the house yourself." }
    ]
  },
  {
    key: "q3_vulnerability",
    text: "You're going through a tough time at work and feel overwhelmed. How do you handle it with your partner?",
    options: [
      { id: "A", text: "Tell them exactly how I feel and ask for support." },
      { id: "B", text: "Drop hints that I'm stressed, hoping they notice." },
      { id: "C", text: "Deal with it on my own; I don't want to burden them." },
      { id: "D", text: "Need constant reassurance that it won't affect our relationship." },
      { id: "E", text: "Become irritable and lash out over small things." }
    ]
  }
];

export function BlockB() {
  const [responses, setResponses] = useState<Record<string, string>>({});
  const { saveBlockB } = useSaveBlock();
  const navigate = useNavigate();

  const handleSelect = (qKey: string, optId: string) => {
    setResponses(prev => ({ ...prev, [qKey]: optId }));
  };

  const handleNext = () => {
    saveBlockB.mutate(
      { scenario_responses: responses },
      { onSuccess: () => navigate("/onboarding/block-c") }
    );
  };

  const allAnswered = SCENARIOS.every(s => responses[s.key]);

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-display font-bold">Relational Scenarios</h2>
        <p className="text-muted-foreground text-lg">
          Choose the reaction that feels most true to you, even if it's not ideal.
        </p>
      </div>

      <div className="space-y-8">
        {SCENARIOS.map((scenario, index) => (
          <div key={scenario.key} className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-medium mb-6">
              <span className="text-primary mr-2">{index + 1}.</span>
              {scenario.text}
            </h3>
            
            <div className="space-y-3">
              {scenario.options.map(opt => {
                const isSelected = responses[scenario.key] === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleSelect(scenario.key, opt.id)}
                    className={`
                      w-full text-left p-4 rounded-lg border transition-all
                      ${isSelected 
                        ? 'border-primary bg-primary/10 text-foreground ring-1 ring-primary' 
                        : 'border-border bg-background hover:border-primary/50 text-muted-foreground hover:text-foreground'
                      }
                    `}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={handleNext}
          disabled={!allAnswered || saveBlockB.isPending}
          className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {saveBlockB.isPending ? "Saving..." : "Save & Continue"}
        </button>
      </div>
    </div>
  );
}
