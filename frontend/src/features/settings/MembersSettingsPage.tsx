import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { addMember, fetchMembers, removeMember, updateMember } from "./api";
import { PageHeader } from "../../shared/components/PageHeader";
import { Button } from "../../shared/components/Button";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { Modal } from "../../shared/components/Modal";
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from "../../shared/components/Table";
import { LoadingState } from "../../shared/components/LoadingState";
import { ErrorState } from "../../shared/components/ErrorState";
import { RoleBadge } from "../../shared/components/StatusBadge";
import { ConfirmDialog } from "../../shared/components/ConfirmDialog";
import { STORAGE_KEYS } from "../../shared/constants/storage";

const ROLE_OPTIONS = [
  { value: "ADMIN", label: "Admin" },
  { value: "FINANCE", label: "Finance" },
  { value: "LEGAL", label: "Legal" },
  { value: "VIEWER", label: "Viewer" },
];

export function MembersSettingsPage() {
  const queryClient = useQueryClient();
  const workspaceId = Number(localStorage.getItem(STORAGE_KEYS.WORKSPACE_ID));
  const [inviteOpen, setInviteOpen] = useState(false);
  const [removeId, setRemoveId] = useState<number | null>(null);

  const { data: members, isLoading, isError, refetch } = useQuery({
    queryKey: ["members", workspaceId],
    queryFn: () => fetchMembers(workspaceId),
    enabled: !!workspaceId,
  });

  const inviteForm = useForm<{ email: string; role: string }>({
    defaultValues: { email: "", role: "VIEWER" },
  });

  const inviteMutation = useMutation({
    mutationFn: (data: { email: string; role: string }) => addMember(workspaceId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      setInviteOpen(false);
      inviteForm.reset();
    },
  });

  const removeMutation = useMutation({
    mutationFn: (memberId: number) => removeMember(workspaceId, memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      setRemoveId(null);
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ memberId, role }: { memberId: number; role: string }) =>
      updateMember(workspaceId, memberId, { role }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["members"] }),
  });

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Team members"
        description="Manage who has access to this workspace"
        actions={
          <Button onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Invite member
          </Button>
        }
      />
      <Table>
        <TableHead>
          <TableRow>
            <TableHeader>Name</TableHeader>
            <TableHeader>Email</TableHeader>
            <TableHeader>Role</TableHeader>
            <TableHeader>Status</TableHeader>
            <TableHeader></TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {members?.map((m) => (
            <TableRow key={m.id}>
              <TableCell>{m.user.first_name} {m.user.last_name}</TableCell>
              <TableCell>{m.user.email}</TableCell>
              <TableCell>
                {m.role === "OWNER" ? (
                  <RoleBadge role={m.role} />
                ) : (
                  <Select
                    className="w-32"
                    options={ROLE_OPTIONS}
                    value={m.role}
                    onChange={(e) => updateRoleMutation.mutate({ memberId: m.id, role: e.target.value })}
                  />
                )}
              </TableCell>
              <TableCell>{m.is_active ? "Active" : "Inactive"}</TableCell>
              <TableCell>
                {m.role !== "OWNER" && (
                  <Button variant="ghost" size="sm" onClick={() => setRemoveId(m.id)}>Remove</Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite member">
        <form onSubmit={inviteForm.handleSubmit((d) => inviteMutation.mutate(d))} className="space-y-4">
          <Input label="Email" type="email" {...inviteForm.register("email")} />
          <Select label="Role" options={ROLE_OPTIONS} {...inviteForm.register("role")} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button type="submit" loading={inviteMutation.isPending}>Invite</Button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog
        open={removeId !== null}
        onClose={() => setRemoveId(null)}
        onConfirm={() => removeId && removeMutation.mutate(removeId)}
        title="Remove member"
        message="They will lose access to this workspace."
        loading={removeMutation.isPending}
      />
    </div>
  );
}
