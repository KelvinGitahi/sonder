/**
 * Authentication type definitions.
 */

export interface UserInfo {
  id: string;
  email: string;
  display_name: string | null;
  is_email_verified: boolean;
  has_completed_assessment: boolean;
  has_paid: boolean;
  is_admin: boolean;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: UserInfo;
}

export interface RegisterResponse {
  id: string;
  email: string;
  message: string;
}

export interface RefreshResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface AuthState {
  user: UserInfo | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
