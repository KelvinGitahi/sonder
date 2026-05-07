export interface MatchProfileStub {
  id: string;
  display_name: string | null;
  age: number | null;
  city: string | null;
  country: string | null;
}

export interface MatchListResponse {
  id: string;
  target_profile: MatchProfileStub;
  score_composite: number;
  score_ocean: number;
  score_attachment: number;
  score_values: number;
  rationale: string;
  status: string;
  created_at: string;
}

export interface MatchDetailResponse extends MatchListResponse {
  target_values_top5: string[];
  target_bio_responses: Record<string, string>;
  has_been_revealed: boolean;
}

export interface RevealResponse {
  success: boolean;
  remaining_credits: number;
  message: string;
}

export interface PreviewProfile {
  id: string;
  display_name: string | null;
  city: string | null;
  country: string | null;
}
