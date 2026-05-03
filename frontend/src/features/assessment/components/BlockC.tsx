import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSaveBlock } from "../hooks/useAssessment";
import { ValueEntry } from "../types";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const VALUE_DOMAINS = [
  "GROWTH", "AUTONOMY", "SECURITY", "FAMILY", "COMMUNITY",
  "ADVENTURE", "SPIRITUALITY", "ACHIEVEMENT", "CREATIVITY",
  "INTEGRITY", "BALANCE", "JUSTICE", "INTELLECT", "CONNECTION"
];

function SortableItem({ id }: { id: string }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="p-4 mb-2 bg-card border border-border rounded-lg shadow-sm cursor-grab active:cursor-grabbing flex items-center justify-between"
    >
      <span className="font-medium">{id}</span>
      <svg className="w-5 h-5 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </div>
  );
}

export function BlockC() {
  const [step, setStep] = useState<1 | 2>(1);
  const [values, setValues] = useState<ValueEntry[]>(
    VALUE_DOMAINS.map(d => ({ dimension: d, self_importance: 2, partner_importance: 2 }))
  );
  
  // For step 2
  const [ranked, setRanked] = useState<string[]>([]);
  
  const { saveBlockC } = useSaveBlock();
  const navigate = useNavigate();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const updateValue = (dimension: string, field: 'self_importance' | 'partner_importance', val: number) => {
    setValues(prev => prev.map(v => v.dimension === dimension ? { ...v, [field]: val } : v));
  };

  const handleNextStep = () => {
    if (step === 1) {
      // Pick top 5 based on partner importance as initial ranking
      const top = [...values].sort((a, b) => b.partner_importance - a.partner_importance).slice(0, 5).map(v => v.dimension);
      setRanked(top);
      setStep(2);
      window.scrollTo(0, 0);
    } else {
      saveBlockC.mutate(
        { values, ranked_top_5: ranked },
        { onSuccess: () => navigate("/onboarding/block-d") }
      );
    }
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    
    if (active.id !== over.id) {
      setRanked((items) => {
        const oldIndex = items.indexOf(active.id);
        const newIndex = items.indexOf(over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-display font-bold">Core Values</h2>
        <p className="text-muted-foreground text-lg">
          {step === 1 
            ? "Rate each domain on how important it is to you, and how important it is in a partner." 
            : "Rank your top 5 non-negotiable domains."}
        </p>
      </div>

      {step === 1 ? (
        <div className="space-y-6">
          {values.map(v => (
            <div key={v.dimension} className="bg-card border border-border p-5 rounded-xl space-y-4">
              <h3 className="font-semibold text-lg">{v.dimension}</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">My Identity</span>
                    <span className="font-medium">{v.self_importance}/4</span>
                  </div>
                  <input 
                    type="range" min="0" max="4" step="1" 
                    value={v.self_importance}
                    onChange={(e) => updateValue(v.dimension, 'self_importance', parseInt(e.target.value))}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Not important</span>
                    <span>Core to who I am</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Partner Requirement</span>
                    <span className="font-medium text-accent">{v.partner_importance}/4</span>
                  </div>
                  <input 
                    type="range" min="0" max="4" step="1" 
                    value={v.partner_importance}
                    onChange={(e) => updateValue(v.dimension, 'partner_importance', parseInt(e.target.value))}
                    className="w-full accent-accent"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Flexible</span>
                    <span className={v.partner_importance === 4 ? "text-destructive font-bold" : ""}>
                      {v.partner_importance === 4 ? "Non-negotiable" : "Important"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="max-w-md mx-auto">
          <DndContext 
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext 
              items={ranked}
              strategy={verticalListSortingStrategy}
            >
              {ranked.map(id => (
                <SortableItem key={id} id={id} />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      )}

      <div className="flex justify-end pt-4">
        <button
          onClick={handleNextStep}
          disabled={saveBlockC.isPending}
          className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {saveBlockC.isPending ? "Saving..." : step === 1 ? "Continue to Ranking" : "Save & Continue"}
        </button>
      </div>
    </div>
  );
}
