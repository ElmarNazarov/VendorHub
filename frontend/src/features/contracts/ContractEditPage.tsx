import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { fetchContract, updateContract } from "./api";
import { ContractForm } from "./ContractForm";
import { PageHeader } from "../../shared/components/PageHeader";
import { LoadingState } from "../../shared/components/LoadingState";
import { ErrorState } from "../../shared/components/ErrorState";

export function ContractEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const contractId = Number(id);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["contracts", contractId],
    queryFn: () => fetchContract(contractId),
    enabled: !!contractId,
  });

  const mutation = useMutation({
    mutationFn: (formData: Parameters<typeof updateContract>[1]) => updateContract(contractId, formData),
    onSuccess: () => navigate(`/app/contracts/${contractId}`),
  });

  if (isLoading) return <LoadingState />;
  if (isError || !data) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title={`Edit ${data.title}`} />
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <ContractForm defaultValues={data} onSubmit={(d) => mutation.mutate(d)} loading={mutation.isPending} />
      </div>
    </div>
  );
}
