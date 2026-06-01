import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { fetchVendor, updateVendor } from "./api";
import { VendorForm } from "./VendorForm";
import { PageHeader } from "../../shared/components/PageHeader";
import { LoadingState } from "../../shared/components/LoadingState";
import { ErrorState } from "../../shared/components/ErrorState";
import type { VendorFormData } from "./schemas";

export function VendorEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const vendorId = Number(id);

  const { data: vendor, isLoading, isError, refetch } = useQuery({
    queryKey: ["vendors", vendorId],
    queryFn: () => fetchVendor(vendorId),
    enabled: !!vendorId,
  });

  const mutation = useMutation({
    mutationFn: (data: VendorFormData) => updateVendor(vendorId, data),
    onSuccess: () => navigate(`/app/vendors/${vendorId}`),
  });

  if (isLoading) return <LoadingState />;
  if (isError || !vendor) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title={`Edit ${vendor.name}`} />
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <VendorForm
          defaultValues={vendor}
          onSubmit={(data) => mutation.mutate(data)}
          loading={mutation.isPending}
        />
      </div>
    </div>
  );
}
