import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import {
  archiveVendor,
  deleteVendor,
  fetchVendor,
  fetchVendorContracts,
  fetchVendorDocuments,
  fetchVendorInvoices,
} from "./api";
import { PageHeader } from "../../shared/components/PageHeader";
import { Button } from "../../shared/components/Button";
import { LoadingState } from "../../shared/components/LoadingState";
import { ErrorState } from "../../shared/components/ErrorState";
import { ConfirmDialog } from "../../shared/components/ConfirmDialog";
import { VendorStatusBadge, RiskBadge } from "../../shared/components/StatusBadge";
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from "../../shared/components/Table";
import { ContractStatusBadge } from "../../shared/components/StatusBadge";
import { InvoiceStatusBadge } from "../../shared/components/StatusBadge";
import { formatDate } from "../../shared/utils/formatDate";
import { formatMoney } from "../../shared/utils/formatMoney";
import { cn } from "../../shared/utils/cn";

const tabs = ["overview", "contracts", "invoices", "documents"] as const;

export function VendorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const vendorId = Number(id);
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("overview");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const vendorQuery = useQuery({
    queryKey: ["vendors", vendorId],
    queryFn: () => fetchVendor(vendorId),
    enabled: !!vendorId,
  });

  const contractsQuery = useQuery({
    queryKey: ["vendors", vendorId, "contracts"],
    queryFn: () => fetchVendorContracts(vendorId),
    enabled: activeTab === "contracts",
  });

  const invoicesQuery = useQuery({
    queryKey: ["vendors", vendorId, "invoices"],
    queryFn: () => fetchVendorInvoices(vendorId),
    enabled: activeTab === "invoices",
  });

  const documentsQuery = useQuery({
    queryKey: ["vendors", vendorId, "documents"],
    queryFn: () => fetchVendorDocuments(vendorId),
    enabled: activeTab === "documents",
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteVendor(vendorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      navigate("/app/vendors");
    },
  });

  const archiveMutation = useMutation({
    mutationFn: () => archiveVendor(vendorId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vendors", vendorId] }),
  });

  if (vendorQuery.isLoading) return <LoadingState />;
  if (vendorQuery.isError || !vendorQuery.data) {
    return <ErrorState onRetry={vendorQuery.refetch} />;
  }

  const vendor = vendorQuery.data;

  return (
    <div>
      <PageHeader
        title={vendor.name}
        description={vendor.legal_name || vendor.email}
        actions={
          <>
            <Button variant="secondary" onClick={() => navigate(`/app/vendors/${vendorId}/edit`)}>
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
            {vendor.status !== "ARCHIVED" && (
              <Button variant="secondary" onClick={() => archiveMutation.mutate()} loading={archiveMutation.isPending}>
                Archive
              </Button>
            )}
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </>
        }
      />
      <div className="mb-6 flex flex-wrap gap-2">
        <VendorStatusBadge status={vendor.status} />
        <RiskBadge level={vendor.risk_level} />
        {vendor.category && (
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {vendor.category}
          </span>
        )}
      </div>
      <div className="mb-6 border-b border-slate-200">
        <nav className="-mb-px flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "border-b-2 pb-3 text-sm font-medium capitalize",
                activeTab === tab
                  ? "border-brand-600 text-brand-600"
                  : "border-transparent text-slate-500 hover:text-slate-700",
              )}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>
      {activeTab === "overview" && (
        <div className="grid gap-6 sm:grid-cols-2">
          <InfoCard title="Contact" items={[
            ["Email", vendor.email],
            ["Phone", vendor.phone],
            ["Website", vendor.website],
          ]} />
          <InfoCard title="Location" items={[
            ["Address", vendor.address],
            ["City", vendor.city],
            ["Country", vendor.country],
            ["Tax ID", vendor.tax_id],
          ]} />
          {vendor.notes && (
            <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-slate-900">Notes</h3>
              <p className="mt-2 text-sm text-slate-600 whitespace-pre-wrap">{vendor.notes}</p>
            </div>
          )}
        </div>
      )}
      {activeTab === "contracts" && (
        <TabTable
          loading={contractsQuery.isLoading}
          empty="No contracts for this vendor"
          headers={["Title", "Status", "End date", "Value"]}
          rows={contractsQuery.data?.map((c) => [
            <Link key={c.id} to={`/app/contracts/${c.id}`} className="text-brand-600 hover:underline">{c.title}</Link>,
            <ContractStatusBadge key={`s-${c.id}`} status={c.status} />,
            formatDate(c.end_date),
            formatMoney(c.value, c.currency),
          ])}
        />
      )}
      {activeTab === "invoices" && (
        <TabTable
          loading={invoicesQuery.isLoading}
          empty="No invoices for this vendor"
          headers={["Number", "Status", "Due date", "Amount"]}
          rows={invoicesQuery.data?.map((inv) => [
            <Link key={inv.id} to={`/app/invoices/${inv.id}`} className="text-brand-600 hover:underline">{inv.invoice_number}</Link>,
            <InvoiceStatusBadge key={`s-${inv.id}`} status={inv.status} />,
            formatDate(inv.due_date),
            formatMoney(inv.amount, inv.currency),
          ])}
        />
      )}
      {activeTab === "documents" && (
        <TabTable
          loading={documentsQuery.isLoading}
          empty="No documents for this vendor"
          headers={["Title", "Type", "Size", "Uploaded"]}
          rows={documentsQuery.data?.map((d) => [
            d.title,
            d.file_type,
            d.size ? `${Math.round(d.size / 1024)} KB` : "—",
            formatDate(d.created_at),
          ])}
        />
      )}
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => deleteMutation.mutate()}
        title="Delete vendor"
        message="This will archive the vendor. Are you sure?"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}

function InfoCard({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="mb-3 text-sm font-semibold text-slate-900">{title}</h3>
      <dl className="space-y-2">
        {items.map(([label, value]) => (
          <div key={label} className="flex justify-between text-sm">
            <dt className="text-slate-500">{label}</dt>
            <dd className="text-slate-900">{value || "—"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function TabTable({
  loading,
  empty,
  headers,
  rows,
}: {
  loading: boolean;
  empty: string;
  headers: string[];
  rows?: React.ReactNode[][];
}) {
  if (loading) return <LoadingState />;
  if (!rows?.length) return <p className="text-sm text-slate-500">{empty}</p>;
  return (
    <Table>
      <TableHead>
        <TableRow>
          {headers.map((h) => <TableHeader key={h}>{h}</TableHeader>)}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row, i) => (
          <TableRow key={i}>
            {row.map((cell, j) => <TableCell key={j}>{cell}</TableCell>)}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
