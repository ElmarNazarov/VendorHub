import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Pencil, CheckCircle, XCircle } from "lucide-react";
import { fetchInvoice, markInvoicePaid, cancelInvoice } from "./api";
import { PageHeader } from "../../shared/components/PageHeader";
import { Button } from "../../shared/components/Button";
import { LoadingState } from "../../shared/components/LoadingState";
import { ErrorState } from "../../shared/components/ErrorState";
import { InvoiceStatusBadge } from "../../shared/components/StatusBadge";
import { formatDate } from "../../shared/utils/formatDate";
import { formatMoney } from "../../shared/utils/formatMoney";

export function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const invoiceId = Number(id);

  const { data: invoice, isLoading, isError, refetch } = useQuery({
    queryKey: ["invoices", invoiceId],
    queryFn: () => fetchInvoice(invoiceId),
    enabled: !!invoiceId,
  });

  const markPaidMutation = useMutation({
    mutationFn: () => markInvoicePaid(invoiceId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["invoices", invoiceId] }),
  });

  const cancelMutation = useMutation({
    mutationFn: () => cancelInvoice(invoiceId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["invoices", invoiceId] }),
  });

  if (isLoading) return <LoadingState />;
  if (isError || !invoice) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title={invoice.invoice_number}
        description={invoice.vendor_name}
        actions={
          <>
            <Button variant="secondary" onClick={() => navigate(`/app/invoices/${invoiceId}/edit`)}>
              <Pencil className="h-4 w-4" /> Edit
            </Button>
            {invoice.status !== "PAID" && invoice.status !== "CANCELLED" && (
              <Button onClick={() => markPaidMutation.mutate()} loading={markPaidMutation.isPending}>
                <CheckCircle className="h-4 w-4" /> Mark paid
              </Button>
            )}
            {invoice.status !== "CANCELLED" && invoice.status !== "PAID" && (
              <Button variant="danger" onClick={() => cancelMutation.mutate()} loading={cancelMutation.isPending}>
                <XCircle className="h-4 w-4" /> Cancel
              </Button>
            )}
          </>
        }
      />
      <div className="mb-4"><InvoiceStatusBadge status={invoice.status} /></div>
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-sm text-slate-500">Vendor</dt><dd className="font-medium"><Link to={`/app/vendors/${invoice.vendor}`} className="text-brand-600">{invoice.vendor_name}</Link></dd></div>
          <div><dt className="text-sm text-slate-500">Amount</dt><dd className="font-medium">{formatMoney(invoice.amount, invoice.currency)}</dd></div>
          <div><dt className="text-sm text-slate-500">Issue date</dt><dd>{formatDate(invoice.issue_date)}</dd></div>
          <div><dt className="text-sm text-slate-500">Due date</dt><dd>{formatDate(invoice.due_date)}</dd></div>
          <div><dt className="text-sm text-slate-500">Paid date</dt><dd>{formatDate(invoice.paid_date)}</dd></div>
        </dl>
        {invoice.notes && (
          <div className="mt-6 border-t pt-4">
            <h3 className="text-sm font-semibold">Notes</h3>
            <p className="mt-2 text-sm text-slate-600">{invoice.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
