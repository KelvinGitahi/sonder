import { useQuery } from "@tanstack/react-query";
import { chatApi } from "../api";

export const CHAT_TOKEN_KEY = ["chat", "token"];

export function useChatToken() {
  return useQuery({
    queryKey: CHAT_TOKEN_KEY,
    queryFn: chatApi.getToken,
    staleTime: Infinity, // Token doesn't expire quickly
  });
}
