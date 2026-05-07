/**
 * Authentication hook — manages auth state, login, register, logout.
 *
 * Uses TanStack Query for server state and localStorage for token persistence
 * across PWA installs and devices (AUTH-5).
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useCallback } from "react";
import { api } from "@/lib/api-client";
import { authApi } from "../api";
import type { UserInfo } from "../types";

export const USER_QUERY_KEY = ["auth", "user"] as const;

export function useAuth() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Fetch current user if we have tokens
  const {
    data: user,
    isLoading,
    isError,
  } = useQuery<UserInfo>({
    queryKey: USER_QUERY_KEY,
    queryFn: authApi.getMe,
    enabled: api.hasTokens(),
    retry: false,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  const loginMutation = useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      authApi.login(data),
    onSuccess: (response) => {
      api.setTokens(response.access_token, response.refresh_token);
      queryClient.setQueryData(USER_QUERY_KEY, response.user);

      // Route based on user state
      if (!response.user.is_email_verified) {
        navigate("/verify-email");
      } else if (response.user.is_admin) {
        navigate("/admin");
      } else if (!response.user.has_completed_assessment) {
        navigate("/onboarding/block-a");
      } else if (!response.user.has_paid) {
        navigate("/payment");
      } else {
        navigate("/matches");
      }
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: {
      email: string;
      password: string;
      display_name: string;
    }) => authApi.register(data),
    onSuccess: () => {
      navigate("/verify-email");
    },
  });

  const logout = useCallback(() => {
    api.clearTokens();
    queryClient.setQueryData(USER_QUERY_KEY, null);
    queryClient.clear();
    navigate("/login");
  }, [queryClient, navigate]);

  return {
    user: user ?? null,
    isAuthenticated: !!user && !isError,
    isLoading,
    login: loginMutation,
    register: registerMutation,
    logout,
  };
}
