import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createInvoice } from "./api";
import { InvoiceForm } from "./InvoiceForm";
import { PageHeader } from "../../shared/components/PageHeader";

export function InvoiceCreatePage() {
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: createInvoice,
    onSuccess: (inv) => navigate(`/app/invoices/${inv.id}`),
  });

  return (
    <div>
      <PageHeader title="Add invoice" />
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <InvoiceForm onSubmit={(d) => mutation.mutate(d)} loading={mutation.isPending} submitLabel="Create invoice" />
      </div>
    </div>
  );
}
