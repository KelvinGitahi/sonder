import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSaveBlock } from "../hooks/useAssessment";

const ADJECTIVE_POOL = [
  "Imaginative", "Curious", "Creative", "Unconventional", "Philosophical",
  "Traditional", "Conventional", "Uncreative", "Organized", "Reliable",
  "Ambitious", "Disciplined", "Punctual", "Messy", "Careless", "Spontaneous",
  "Outgoing", "Talkative", "Energetic", "Assertive", "Sociable", "Quiet",
  "Reserved", "Shy", "Empathetic", "Cooperative", "Trusting", "Compassionate",
  "Generous", "Critical", "Stubborn", "Suspicious", "Anxious", "Moody",
  "Sensitive", "Easily stressed", "Reactive", "Calm", "Resilient", "Even-tempered"
];

export function BlockA() {
  const [pass, setPass] = useState<1 | 2>(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [ideal, setIdeal] = useState<string[]>([]);
  
  const { saveBlockA } = useSaveBlock();
  const navigate = useNavigate();

  const toggleWord = (word: string) => {
    if (pass === 1) {
      setSelected(prev => 
        prev.includes(word) ? prev.filter(w => w !== word) : [...prev, word]
      );
    } else {
      setIdeal(prev => 
        prev.includes(word) ? prev.filter(w => w !== word) : [...prev, word]
      );
    }
  };

  const handleNext = () => {
    if (pass === 1) {
      setPass(2);
      window.scrollTo(0, 0);
    } else {
      saveBlockA.mutate(
        { selected_adjectives: selected, ideal_adjectives: ideal },
        { onSuccess: () => navigate("/onboarding/block-b") }
      );
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-display font-bold">
          {pass === 1 ? "Who you are" : "Who you want to be"}
        </h2>
        <p className="text-muted-foreground text-lg">
          {pass === 1 
            ? "Select the words that describe how you actually are." 
            : "Select the words you wish described you more."}
        </p>
      </div>

      <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 p-6 rounded-xl border ${pass === 1 ? 'border-border bg-card' : 'border-primary/20 bg-primary/5'}`}>
        {ADJECTIVE_POOL.map(word => {
          const isSelected = pass === 1 ? selected.includes(word) : ideal.includes(word);
          return (
            <button
              key={word}
              onClick={() => toggleWord(word)}
              className={`
                p-3 rounded-lg text-sm font-medium transition-all
                ${isSelected 
                  ? pass === 1 
                    ? 'bg-primary text-primary-foreground shadow-md' 
                    : 'bg-accent text-accent-foreground shadow-md'
                  : 'bg-background hover:bg-secondary text-foreground border border-border'
                }
              `}
            >
              {word}
            </button>
          );
        })}
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={handleNext}
          disabled={saveBlockA.isPending}
          className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {saveBlockA.isPending ? "Saving..." : pass === 1 ? "Continue to Pass 2" : "Save & Continue"}
        </button>
      </div>
    </div>
  );
}
