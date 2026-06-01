import apiClient from "../../shared/api/client";
import type { PaginatedResponse } from "../../shared/api/types";
import type { Workspace, WorkspaceMember } from "./types";

export async function fetchWorkspaces(): Promise<Workspace[]> {
  const res = await apiClient.get<PaginatedResponse<Workspace> | Workspace[]>("/workspaces/");
  return Array.isArray(res.data) ? res.data : res.data.results;
}

export async function updateWorkspace(id: number, data: { name: string }): Promise<Workspace> {
  const res = await apiClient.patch<Workspace>(`/workspaces/${id}/`, data);
  return res.data;
}

export async function fetchMembers(workspaceId: number): Promise<WorkspaceMember[]> {
  const res = await apiClient.get<WorkspaceMember[]>(`/workspaces/${workspaceId}/members/`);
  return res.data;
}

export async function addMember(
  workspaceId: number,
  data: { email: string; role: string },
): Promise<WorkspaceMember> {
  const res = await apiClient.post<WorkspaceMember>(`/workspaces/${workspaceId}/members/`, data);
  return res.data;
}

export async function updateMember(
  workspaceId: number,
  memberId: number,
  data: { role?: string; is_active?: boolean },
): Promise<WorkspaceMember> {
  const res = await apiClient.patch<WorkspaceMember>(
    `/workspaces/${workspaceId}/members/${memberId}/`,
    data,
  );
  return res.data;
}

export async function removeMember(workspaceId: number, memberId: number): Promise<void> {
  await apiClient.delete(`/workspaces/${workspaceId}/members/${memberId}/`);
}
