import { api } from "@/lib/api-client";
import type { MatchListResponse, MatchDetailResponse, RevealResponse, PreviewProfile } from "./types";

export const matchesApi = {
  getMatches: () => api.get<MatchListResponse[]>("/matches"),
  getPreviews: () => api.get<PreviewProfile[]>("/matches/previews"),
  
  getMatchDetail: (matchId: string) => 
    api.get<MatchDetailResponse>(`/matches/${matchId}`),
    
  revealMatch: (matchId: string) => 
    api.post<RevealResponse>(`/matches/${matchId}/reveal`),
};
