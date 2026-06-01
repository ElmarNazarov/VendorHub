import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createContract } from "./api";
import { ContractForm } from "./ContractForm";
import { PageHeader } from "../../shared/components/PageHeader";
export function ContractCreatePage() {
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: createContract,
    onSuccess: (c) => navigate(`/app/contracts/${c.id}`),
  });

  return (
    <div>
      <PageHeader title="Add contract" />
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <ContractForm onSubmit={(d) => mutation.mutate(d)} loading={mutation.isPending} submitLabel="Create contract" />
      </div>
    </div>
  );
}
