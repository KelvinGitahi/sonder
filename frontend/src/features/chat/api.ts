import { api } from "@/lib/api-client";
import type { ChatTokenResponse } from "./types";

export const chatApi = {
  getToken: () => api.get<ChatTokenResponse>("/chat/token"),
};
