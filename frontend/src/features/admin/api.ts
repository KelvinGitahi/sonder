import { api } from "@/lib/api-client";

export interface AdminStats {
  total_users: number;
  verified_users: number;
  paid_users: number;
  total_matches: number;
}

export interface AdminUserRow {
  id: string;
  email: string;
  is_email_verified: boolean;
  has_paid: boolean;
  is_admin: boolean;
  joined_at: string;
}

export const adminApi = {
  getStats: () => api.get<AdminStats>("/admin/stats"),
  getUsers: () => api.get<AdminUserRow[]>("/admin/users"),
};
