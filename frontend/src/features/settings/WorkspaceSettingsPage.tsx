import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchWorkspaces, updateWorkspace } from "./api";
import { PageHeader } from "../../shared/components/PageHeader";
import { Input } from "../../shared/components/Input";
import { Button } from "../../shared/components/Button";
import { LoadingState } from "../../shared/components/LoadingState";
import { ErrorState } from "../../shared/components/ErrorState";
import { STORAGE_KEYS } from "../../shared/constants/storage";

export function WorkspaceSettingsPage() {
  const queryClient = useQueryClient();
  const workspaceId = Number(localStorage.getItem(STORAGE_KEYS.WORKSPACE_ID));

  const { data: workspaces, isLoading, isError, refetch } = useQuery({
    queryKey: ["workspaces"],
    queryFn: fetchWorkspaces,
  });

  const workspace = workspaces?.find((w) => w.id === workspaceId);

  const { register, handleSubmit } = useForm<{ name: string }>({
    values: { name: workspace?.name || "" },
  });

  const mutation = useMutation({
    mutationFn: (data: { name: string }) => updateWorkspace(workspaceId, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workspaces"] }),
  });

  if (isLoading) return <LoadingState />;
  if (isError || !workspace) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title="Workspace settings" description="Manage your workspace details" />
      <div className="max-w-lg rounded-xl border border-slate-200 bg-white p-6">
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
          <Input label="Workspace name" {...register("name")} />
          <p className="text-sm text-slate-500">Slug: {workspace.slug}</p>
          <Button type="submit" loading={mutation.isPending}>Save changes</Button>
        </form>
      </div>
    </div>
  );
}
