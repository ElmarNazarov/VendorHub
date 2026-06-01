import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, FileText } from "lucide-react";
import { fetchContracts } from "./api";
import { PageHeader } from "../../shared/components/PageHeader";
import { Button } from "../../shared/components/Button";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from "../../shared/components/Table";
import { LoadingState } from "../../shared/components/LoadingState";
import { ErrorState } from "../../shared/components/ErrorState";
import { EmptyState } from "../../shared/components/EmptyState";
import { Pagination } from "../../shared/components/Pagination";
import { ContractStatusBadge } from "../../shared/components/StatusBadge";
import { formatDate } from "../../shared/utils/formatDate";
import { formatMoney } from "../../shared/utils/formatMoney";
import { useDebounce } from "../../shared/hooks/useDebounce";
import { useWorkspaceQuery } from "../../shared/hooks/useWorkspaceQuery";

const STATUS_FILTER = [
  { value: "", label: "All statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "ACTIVE", label: "Active" },
  { value: "EXPIRING_SOON", label: "Expiring Soon" },
  { value: "EXPIRED", label: "Expired" },
  { value: "TERMINATED", label: "Terminated" },
];

export function ContractListPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError, refetch } = useWorkspaceQuery(
    ["contracts", page, debouncedSearch, status],
    () => fetchContracts({ page, search: debouncedSearch || undefined, status: status || undefined }),
  );

  const totalPages = data ? Math.ceil(data.count / 20) : 1;

  return (
    <div>
      <PageHeader
        title="Contracts"
        description="Track vendor contracts and renewals"
        actions={
          <Button onClick={() => navigate("/app/contracts/new")}>
            <Plus className="h-4 w-4" />
            Add contract
          </Button>
        }
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input className="pl-9" placeholder="Search contracts..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <Select className="w-44" options={STATUS_FILTER} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} />
      </div>
      {isLoading && <LoadingState />}
      {isError && <ErrorState onRetry={refetch} />}
      {!isLoading && !isError && data?.results.length === 0 && (
        <EmptyState icon={FileText} title="No contracts" actionLabel="Add contract" onAction={() => navigate("/app/contracts/new")} />
      )}
      {!isLoading && !isError && data && data.results.length > 0 && (
        <>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Title</TableHeader>
                <TableHeader>Vendor</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader>End date</TableHeader>
                <TableHeader>Value</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.results.map((c) => (
                <TableRow key={c.id} onClick={() => navigate(`/app/contracts/${c.id}`)}>
                  <TableCell className="font-medium">{c.title}</TableCell>
                  <TableCell>{c.vendor_name}</TableCell>
                  <TableCell><ContractStatusBadge status={c.status} /></TableCell>
                  <TableCell>{formatDate(c.end_date)}</TableCell>
                  <TableCell>{formatMoney(c.value, c.currency)}</TableCell>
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
