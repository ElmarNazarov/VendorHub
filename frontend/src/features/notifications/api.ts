import apiClient from "../../shared/api/client";
import type { PaginatedResponse } from "../../shared/api/types";
import type { Notification } from "./types";

export async function fetchNotifications(page = 1): Promise<PaginatedResponse<Notification>> {
  const res = await apiClient.get<PaginatedResponse<Notification>>("/notifications/", { params: { page } });
  return res.data;
}

export async function markNotificationRead(id: number): Promise<Notification> {
  const res = await apiClient.post<Notification>(`/notifications/${id}/read/`);
  return res.data;
}

export async function markAllNotificationsRead(): Promise<void> {
  await apiClient.post("/notifications/mark-all-read/");
}
