import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { STORAGE_KEYS } from "../../shared/constants/storage";
import { getMe, login, logout, register } from "./api";
import type { LoginFormData, RegisterFormData } from "./schemas";

export function useAuth() {
  const queryClient = useQueryClient();
  const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  const isAuthenticated = !!token;

  const meQuery = useQuery({
    queryKey: ["auth", "me"],
    queryFn: getMe,
    enabled: isAuthenticated,
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: (data: LoginFormData) => login(data),
    onSuccess: (data) => {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.access);
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh);
      queryClient.invalidateQueries({ queryKey: ["auth"] });
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: RegisterFormData) => register(data),
    onSuccess: (data) => {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.access);
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh);
      queryClient.invalidateQueries({ queryKey: ["auth"] });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const refresh = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      if (refresh) {
        try {
          await logout(refresh);
        } catch {
          // ignore logout errors
        }
      }
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.WORKSPACE_ID);
      queryClient.clear();
    },
  });

  return {
    user: meQuery.data,
    isAuthenticated,
    isLoading: meQuery.isLoading,
    loginMutation,
    registerMutation,
    logoutMutation,
  };
}
