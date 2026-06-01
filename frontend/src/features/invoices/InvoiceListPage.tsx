import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Receipt } from "lucide-react";
import { fetchInvoices } from "./api";
import { PageHeader } from "../../shared/components/PageHeader";
import { Button } from "../../shared/components/Button";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from "../../shared/components/Table";
import { LoadingState } from "../../shared/components/LoadingState";
import { ErrorState } from "../../shared/components/ErrorState";
import { EmptyState } from "../../shared/components/EmptyState";
import { Pagination } from "../../shared/components/Pagination";
import { InvoiceStatusBadge } from "../../shared/components/StatusBadge";
import { formatDate } from "../../shared/utils/formatDate";
import { formatMoney } from "../../shared/utils/formatMoney";
import { useDebounce } from "../../shared/hooks/useDebounce";
import { useWorkspaceQuery } from "../../shared/hooks/useWorkspaceQuery";

const STATUS_FILTER = [
  { value: "", label: "All statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "PENDING", label: "Pending" },
  { value: "PAID", label: "Paid" },
  { value: "OVERDUE", label: "Overdue" },
  { value: "CANCELLED", label: "Cancelled" },
];

export function InvoiceListPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError, refetch } = useWorkspaceQuery(
    ["invoices", page, debouncedSearch, status],
    () => fetchInvoices({ page, search: debouncedSearch || undefined, status: status || undefined }),
  );

  const totalPages = data ? Math.ceil(data.count / 20) : 1;

  return (
    <div>
      <PageHeader
        title="Invoices"
        description="Track and manage vendor invoices"
        actions={
          <Button onClick={() => navigate("/app/invoices/new")}>
            <Plus className="h-4 w-4" />
            Add invoice
          </Button>
        }
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input className="pl-9" placeholder="Search invoices..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <Select className="w-40" options={STATUS_FILTER} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} />
      </div>
      {isLoading && <LoadingState />}
      {isError && <ErrorState onRetry={refetch} />}
      {!isLoading && !isError && data?.results.length === 0 && (
        <EmptyState icon={Receipt} title="No invoices" actionLabel="Add invoice" onAction={() => navigate("/app/invoices/new")} />
      )}
      {!isLoading && !isError && data && data.results.length > 0 && (
        <>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Number</TableHeader>
                <TableHeader>Vendor</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader>Due date</TableHeader>
                <TableHeader>Amount</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.results.map((inv) => (
                <TableRow key={inv.id} onClick={() => navigate(`/app/invoices/${inv.id}`)}>
                  <TableCell className="font-medium">{inv.invoice_number}</TableCell>
                  <TableCell>{inv.vendor_name}</TableCell>
                  <TableCell><InvoiceStatusBadge status={inv.status} /></TableCell>
                  <TableCell>{formatDate(inv.due_date)}</TableCell>
                  <TableCell>{formatMoney(inv.amount, inv.currency)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination page={page} totalPages={totalPages} totalCount={data.count} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
