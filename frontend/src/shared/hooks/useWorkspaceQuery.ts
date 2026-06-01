import { useQuery, type UseQueryOptions, type UseQueryResult } from "@tanstack/react-query";
import { useCurrentWorkspace } from "./useCurrentWorkspace";

export function useWorkspaceQuery<T>(
  queryKey: unknown[],
  queryFn: () => Promise<T>,
  options?: Omit<UseQueryOptions<T>, "queryKey" | "queryFn" | "enabled">,
): UseQueryResult<T> {
  const { workspaceId } = useCurrentWorkspace();

  return useQuery({
    ...options,
    queryKey: [...queryKey, workspaceId],
    queryFn,
    enabled: !!workspaceId && (options?.enabled ?? true),
  });
}
