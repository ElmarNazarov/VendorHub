import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { fetchInvoice, updateInvoice } from "./api";
import { InvoiceForm } from "./InvoiceForm";
import { PageHeader } from "../../shared/components/PageHeader";
import { LoadingState } from "../../shared/components/LoadingState";
import { ErrorState } from "../../shared/components/ErrorState";

export function InvoiceEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const invoiceId = Number(id);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["invoices", invoiceId],
    queryFn: () => fetchInvoice(invoiceId),
    enabled: !!invoiceId,
  });

  const mutation = useMutation({
    mutationFn: (formData: Parameters<typeof updateInvoice>[1]) => updateInvoice(invoiceId, formData),
    onSuccess: () => navigate(`/app/invoices/${invoiceId}`),
  });

  if (isLoading) return <LoadingState />;
  if (isError || !data) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title={`Edit ${data.invoice_number}`} />
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <InvoiceForm defaultValues={data} onSubmit={(d) => mutation.mutate(d)} loading={mutation.isPending} />
      </div>
    </div>
  );
}
