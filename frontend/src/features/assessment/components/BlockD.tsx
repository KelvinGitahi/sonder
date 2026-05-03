import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSaveBlock } from "../hooks/useAssessment";
import { BlockDPayload } from "../types";

export function BlockD() {
  const [data, setData] = useState<BlockDPayload>({
    has_children: false,
    open_to_relocation: false,
    religiosity: 0,
    lifestyle_dealbreakers: {}
  });

  const { saveBlockD } = useSaveBlock();
  const navigate = useNavigate();

  const updateField = (field: keyof BlockDPayload, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const toggleDealbreaker = (field: string) => {
    setData(prev => ({
      ...prev,
      lifestyle_dealbreakers: {
        ...prev.lifestyle_dealbreakers,
        [field]: !prev.lifestyle_dealbreakers?.[field]
      }
    }));
  };

  const handleNext = () => {
    saveBlockD.mutate(data, { onSuccess: () => navigate("/onboarding/block-e") });
  };

  const SelectRow = ({ id, label, options }: { id: keyof BlockDPayload, label: string, options: {val: string, label: string}[] }) => (
    <div className="p-4 bg-card border border-border rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <label className="font-medium">{label}</label>
      </div>
      <div className="flex items-center gap-4">
        <select 
          className="bg-background border border-input rounded-md px-3 py-2 text-sm focus:ring-primary"
          value={data[id] as string || ""}
          onChange={(e) => updateField(id, e.target.value)}
        >
          <option value="" disabled>Select...</option>
          {options.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
          <input 
            type="checkbox" 
            className="rounded border-input text-destructive focus:ring-destructive"
            checked={!!data.lifestyle_dealbreakers?.[id]}
            onChange={() => toggleDealbreaker(id as string)}
          />
          Dealbreaker
        </label>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-display font-bold">Lifestyle & Logistics</h2>
        <p className="text-muted-foreground text-lg">
          Check "Dealbreaker" if you absolutely cannot compromise on a difference here.
        </p>
      </div>

      <div className="space-y-4">
        <SelectRow 
          id="relationship_structure" 
          label="Relationship Structure" 
          options={[
            {val: "monogamous", label: "Strictly Monogamous"},
            {val: "open", label: "Ethically Non-Monogamous / Open"},
            {val: "undefined", label: "Flexible / Undefined"}
          ]} 
        />

        <div className="p-4 bg-card border border-border rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div><label className="font-medium">Children Intent</label></div>
          <div className="flex items-center gap-4">
            <select 
              className="bg-background border border-input rounded-md px-3 py-2 text-sm focus:ring-primary"
              value={data.wants_children === undefined ? "" : data.wants_children.toString()}
              onChange={(e) => updateField("wants_children", e.target.value === "true")}
            >
              <option value="" disabled>Select...</option>
              <option value="true">Want children</option>
              <option value="false">Do not want children</option>
            </select>
            <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
              <input type="checkbox" checked={!!data.lifestyle_dealbreakers?.wants_children} onChange={() => toggleDealbreaker("wants_children")} className="rounded text-destructive" />
              Dealbreaker
            </label>
          </div>
        </div>

        <SelectRow 
          id="relationship_pace" 
          label="Relationship Pace" 
          options={[
            {val: "slow", label: "Slow and deliberate"},
            {val: "moderate", label: "Moderate progression"},
            {val: "fast", label: "Dive in deep quickly"}
          ]} 
        />

        <SelectRow 
          id="living_style" 
          label="Living Environment" 
          options={[
            {val: "urban", label: "Urban / City Center"},
            {val: "suburban", label: "Suburban"},
            {val: "rural", label: "Rural / Nature"}
          ]} 
        />
        
        <SelectRow 
          id="geographic_preference" 
          label="Geographic Preference" 
          options={[
            {val: "same_city", label: "Same City Only"},
            {val: "same_country", label: "Same Country"},
            {val: "open", label: "Open Globally"}
          ]} 
        />
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={handleNext}
          disabled={saveBlockD.isPending}
          className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {saveBlockD.isPending ? "Saving..." : "Save & Continue"}
        </button>
      </div>
    </div>
  );
}
