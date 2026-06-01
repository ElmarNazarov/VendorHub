import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Pencil, RefreshCw, XCircle } from "lucide-react";
import { fetchContract, renewContract, terminateContract } from "./api";
import { renewSchema, type RenewFormData } from "./schemas";
import { PageHeader } from "../../shared/components/PageHeader";
import { Button } from "../../shared/components/Button";
import { Input } from "../../shared/components/Input";
import { Modal } from "../../shared/components/Modal";
import { LoadingState } from "../../shared/components/LoadingState";
import { ErrorState } from "../../shared/components/ErrorState";
import { ContractStatusBadge } from "../../shared/components/StatusBadge";
import { formatDate } from "../../shared/utils/formatDate";
import { formatMoney } from "../../shared/utils/formatMoney";

export function ContractDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const contractId = Number(id);
  const [renewOpen, setRenewOpen] = useState(false);

  const { data: contract, isLoading, isError, refetch } = useQuery({
    queryKey: ["contracts", contractId],
    queryFn: () => fetchContract(contractId),
    enabled: !!contractId,
  });

  const terminateMutation = useMutation({
    mutationFn: () => terminateContract(contractId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["contracts", contractId] }),
  });

  const renewMutation = useMutation({
    mutationFn: (data: RenewFormData) => renewContract(contractId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contracts", contractId] });
      setRenewOpen(false);
    },
  });

  const renewForm = useForm<RenewFormData>({ resolver: zodResolver(renewSchema) });

  if (isLoading) return <LoadingState />;
  if (isError || !contract) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title={contract.title}
        description={contract.contract_number}
        actions={
          <>
            <Button variant="secondary" onClick={() => navigate(`/app/contracts/${contractId}/edit`)}>
              <Pencil className="h-4 w-4" /> Edit
            </Button>
            {contract.status !== "TERMINATED" && (
              <>
                <Button variant="secondary" onClick={() => setRenewOpen(true)}>
                  <RefreshCw className="h-4 w-4" /> Renew
                </Button>
                <Button variant="danger" onClick={() => terminateMutation.mutate()} loading={terminateMutation.isPending}>
                  <XCircle className="h-4 w-4" /> Terminate
                </Button>
              </>
            )}
          </>
        }
      />
      <div className="mb-4"><ContractStatusBadge status={contract.status} /></div>
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <Detail label="Vendor" value={<Link to={`/app/vendors/${contract.vendor}`} className="text-brand-600">{contract.vendor_name}</Link>} />
          <Detail label="Value" value={formatMoney(contract.value, contract.currency)} />
          <Detail label="Start date" value={formatDate(contract.start_date)} />
          <Detail label="End date" value={formatDate(contract.end_date)} />
          <Detail label="Renewal date" value={formatDate(contract.renewal_date)} />
          <Detail label="Auto renew" value={contract.auto_renew ? "Yes" : "No"} />
        </dl>
        {contract.description && (
          <div className="mt-6 border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold">Description</h3>
            <p className="mt-2 text-sm text-slate-600">{contract.description}</p>
          </div>
        )}
      </div>
      <Modal open={renewOpen} onClose={() => setRenewOpen(false)} title="Renew contract">
        <form onSubmit={renewForm.handleSubmit((d) => renewMutation.mutate(d))} className="space-y-4">
          <Input label="New end date" type="date" error={renewForm.formState.errors.end_date?.message} {...renewForm.register("end_date")} />
          <Input label="Renewal date" type="date" {...renewForm.register("renewal_date")} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setRenewOpen(false)}>Cancel</Button>
            <Button type="submit" loading={renewMutation.isPending}>Renew</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-slate-900">{value}</dd>
    </div>
  );
}
