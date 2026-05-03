import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { matchesApi } from "../api";

export const MATCHES_KEY = ["matches"];
export const MATCH_DETAIL_KEY = (id: string) => ["matches", id];

export function useMatches() {
  return useQuery({
    queryKey: MATCHES_KEY,
    queryFn: matchesApi.getMatches,
  });
}

export function useMatchDetail(matchId: string) {
  return useQuery({
    queryKey: MATCH_DETAIL_KEY(matchId),
    queryFn: () => matchesApi.getMatchDetail(matchId),
    enabled: !!matchId,
  });
}

export function useRevealMatch() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: matchesApi.revealMatch,
    onSuccess: (_, matchId) => {
      // Invalidate the detail query to trigger a refetch and show revealed data
      queryClient.invalidateQueries({ queryKey: MATCH_DETAIL_KEY(matchId) });
    },
  });
}
