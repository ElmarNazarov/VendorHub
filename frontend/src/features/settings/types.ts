import type { User } from "../auth/types";

export interface Workspace {
  id: number;
  name: string;
  slug: string;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export type WorkspaceRole = "OWNER" | "ADMIN" | "FINANCE" | "LEGAL" | "VIEWER";

export interface WorkspaceMember {
  id: number;
  workspace: number;
  user: User;
  role: WorkspaceRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
