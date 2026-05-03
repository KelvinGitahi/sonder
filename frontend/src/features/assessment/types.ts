export interface AssessmentProgress {
  current_block: string;
  block_a_completed: boolean;
  block_b_completed: boolean;
  block_c_completed: boolean;
  block_d_completed: boolean;
  block_e_completed: boolean;
  is_complete: boolean;
}

export interface BlockAPayload {
  selected_adjectives: string[];
  ideal_adjectives: string[];
}

export interface BlockBPayload {
  scenario_responses: Record<string, string>;
}

export interface ValueEntry {
  dimension: string;
  self_importance: number;
  partner_importance: number;
}

export interface BlockCPayload {
  values: ValueEntry[];
  ranked_top_5: string[];
}

export interface BlockDPayload {
  relationship_structure?: string;
  wants_children?: boolean;
  has_children: boolean;
  open_to_relocation: boolean;
  religiosity: number;
  relationship_pace?: string;
  living_style?: string;
  geographic_preference?: string;
  city?: string;
  country?: string;
  lifestyle_dealbreakers?: Record<string, boolean>;
}

export interface BlockEPayload {
  bio_responses: Record<string, string>;
}
