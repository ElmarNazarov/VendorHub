import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, LogOut, User } from "lucide-react";
import { fetchWorkspaces } from "../../features/settings/api";
import { NotificationDropdown } from "../../features/notifications/NotificationDropdown";
import { useAuth } from "../../features/auth/useAuth";
import { useCurrentWorkspace } from "../hooks/useCurrentWorkspace";

export function Topbar() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, logoutMutation } = useAuth();
  const { workspaceId, setWorkspaceId } = useCurrentWorkspace();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const { data: workspaces = [] } = useQuery({
    queryKey: ["workspaces"],
    queryFn: fetchWorkspaces,
  });

  useEffect(() => {
    if (!workspaceId && workspaces.length > 0) {
      setWorkspaceId(workspaces[0].id);
      queryClient.invalidateQueries();
    }
  }, [workspaceId, workspaces, setWorkspaceId, queryClient]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleWorkspaceChange = (id: number) => {
    setWorkspaceId(id);
    queryClient.invalidateQueries();
  };

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    navigate("/login");
  };

  const currentWorkspace = workspaces.find((w) => String(w.id) === workspaceId);

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
      <div className="flex items-center gap-2">
        <label htmlFor="workspace-select" className="sr-only">
          Workspace
        </label>
        <select
          id="workspace-select"
          value={workspaceId || ""}
          onChange={(e) => handleWorkspaceChange(Number(e.target.value))}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          {workspaces.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
        {currentWorkspace && (
          <span className="hidden text-xs text-slate-400 sm:inline">{currentWorkspace.slug}</span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <NotificationDropdown />
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <User className="h-4 w-4" />
            </div>
            <span className="hidden sm:inline">
              {user?.first_name || user?.email?.split("@")[0]}
            </span>
            <ChevronDown className="h-4 w-4" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 z-50 mt-2 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
              <div className="border-b border-slate-100 px-4 py-2">
                <p className="text-sm font-medium text-slate-900">{user?.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
