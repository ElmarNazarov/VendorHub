import { useCallback, useEffect, useState } from "react";
import { STORAGE_KEYS } from "../constants/storage";

function readWorkspaceId() {
  return localStorage.getItem(STORAGE_KEYS.WORKSPACE_ID);
}

export function useCurrentWorkspace() {
  const [workspaceId, setWorkspaceIdState] = useState(readWorkspaceId);

  useEffect(() => {
    const sync = () => setWorkspaceIdState(readWorkspaceId());
    window.addEventListener("workspace-changed", sync);
    return () => window.removeEventListener("workspace-changed", sync);
  }, []);

  const setWorkspaceId = useCallback((id: string | number) => {
    localStorage.setItem(STORAGE_KEYS.WORKSPACE_ID, String(id));
    setWorkspaceIdState(String(id));
    window.dispatchEvent(new Event("workspace-changed"));
  }, []);

  const clearWorkspaceId = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.WORKSPACE_ID);
    setWorkspaceIdState(null);
    window.dispatchEvent(new Event("workspace-changed"));
  }, []);

  return { workspaceId, setWorkspaceId, clearWorkspaceId };
}
