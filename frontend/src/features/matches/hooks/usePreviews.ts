import { useQuery } from "@tanstack/react-query";
import { matchesApi } from "../api";

export function usePreviews() {
  return useQuery({
    queryKey: ["matches", "previews"],
    queryFn: matchesApi.getPreviews,
    staleTime: 5 * 60 * 1000,
  });
}
