export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  date_joined: string;
  created_at: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginResponse extends AuthTokens {}

export interface RegisterResponse extends AuthTokens {
  user: User;
}
