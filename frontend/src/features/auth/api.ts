import apiClient from "../../shared/api/client";
import type { LoginResponse, RegisterResponse, User } from "./types";
import type { LoginFormData, RegisterFormData } from "./schemas";

export async function login(data: LoginFormData): Promise<LoginResponse> {
  const res = await apiClient.post<LoginResponse>("/auth/login/", data);
  return res.data;
}

export async function register(data: RegisterFormData): Promise<RegisterResponse> {
  const res = await apiClient.post<RegisterResponse>("/auth/register/", data);
  return res.data;
}

export async function logout(refresh: string): Promise<void> {
  await apiClient.post("/auth/logout/", { refresh });
}

export async function getMe(): Promise<User> {
  const res = await apiClient.get<User>("/auth/me/");
  return res.data;
}
