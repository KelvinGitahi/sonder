/**
 * Authentication API calls.
 * All calls go through the typed API client — no raw fetch/axios.
 */

import { api } from "@/lib/api-client";
import type { LoginResponse, RegisterResponse, UserInfo } from "./types";

export const authApi = {
  register: (data: { email: string; password: string; display_name: string }) =>
    api.post<RegisterResponse>("/auth/register", data),

  verifyEmail: (token: string) =>
    api.post<{ message: string }>("/auth/verify-email", { token }),

  login: (data: { email: string; password: string }) =>
    api.post<LoginResponse>("/auth/login", data),

  refresh: (refresh_token: string) =>
    api.post<{ access_token: string; refresh_token: string }>(
      "/auth/refresh",
      { refresh_token }
    ),

  requestPasswordReset: (email: string) =>
    api.post<{ message: string }>("/auth/reset-password/request", { email }),

  confirmPasswordReset: (token: string, new_password: string) =>
    api.post<{ message: string }>("/auth/reset-password/confirm", {
      token,
      new_password,
    }),

  getMe: () => api.get<UserInfo>("/auth/me"),
};
