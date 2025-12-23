// src/types/auth.ts
export interface User {
  id: string;
  email: string;
  display_name: string;
  is_email_verified: boolean;
  subscription_status: string;
  active_wallet_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  display_name: string;
}
