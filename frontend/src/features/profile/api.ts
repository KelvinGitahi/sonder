import { api } from "@/lib/api-client";

export interface ProfileData {
  id: string;
  display_name: string | null;
  city: string | null;
  country: string | null;
  bio_responses: Record<string, string> | null;
  lifestyle_dealbreakers: Record<string, unknown> | null;
  is_paused: boolean;
}

export interface ProfileUpdatePayload {
  display_name?: string;
  bio_responses?: Record<string, string>;
  lifestyle_dealbreakers?: Record<string, unknown>;
  is_paused?: boolean;
}

export const profileApi = {
  getMyProfile: () => api.get<ProfileData>("/profiles/me"),
  updateMyProfile: (data: ProfileUpdatePayload) =>
    api.patch<ProfileData>("/profiles/me", data),
};
