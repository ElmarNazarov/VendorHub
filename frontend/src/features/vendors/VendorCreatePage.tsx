import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createVendor } from "./api";
import { VendorForm } from "./VendorForm";
import { PageHeader } from "../../shared/components/PageHeader";
import type { VendorFormData } from "./schemas";

export function VendorCreatePage() {
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: createVendor,
    onSuccess: (v) => navigate(`/app/vendors/${v.id}`),
  });

  const onSubmit = (data: VendorFormData) => mutation.mutate(data);

  return (
    <div>
      <PageHeader title="Add vendor" description="Create a new vendor record" />
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <VendorForm onSubmit={onSubmit} loading={mutation.isPending} submitLabel="Create vendor" />
      </div>
    </div>
  );
}
