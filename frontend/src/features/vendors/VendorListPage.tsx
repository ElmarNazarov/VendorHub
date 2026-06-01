import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Users } from "lucide-react";
import { fetchVendors } from "./api";
import { PageHeader } from "../../shared/components/PageHeader";
import { Button } from "../../shared/components/Button";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from "../../shared/components/Table";
import { LoadingState } from "../../shared/components/LoadingState";
import { ErrorState } from "../../shared/components/ErrorState";
import { EmptyState } from "../../shared/components/EmptyState";
import { Pagination } from "../../shared/components/Pagination";
import { VendorStatusBadge, RiskBadge } from "../../shared/components/StatusBadge";
import { useDebounce } from "../../shared/hooks/useDebounce";
import { useWorkspaceQuery } from "../../shared/hooks/useWorkspaceQuery";

const STATUS_FILTER = [
  { value: "", label: "All statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "ARCHIVED", label: "Archived" },
];

const RISK_FILTER = [
  { value: "", label: "All risk levels" },
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

export function VendorListPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [riskLevel, setRiskLevel] = useState("");
  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError, refetch } = useWorkspaceQuery(
    ["vendors", page, debouncedSearch, status, riskLevel],
    () =>
      fetchVendors({
        page,
        search: debouncedSearch || undefined,
        status: status || undefined,
        risk_level: riskLevel || undefined,
      }),
  );

  const totalPages = data ? Math.ceil(data.count / 20) : 1;

  return (
    <div>
      <PageHeader
        title="Vendors"
        description="Manage your vendor relationships"
        actions={
          <Button onClick={() => navigate("/app/vendors/new")}>
            <Plus className="h-4 w-4" />
            Add vendor
          </Button>
        }
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Search vendors..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <Select
          className="w-40"
          options={STATUS_FILTER}
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
        />
        <Select
          className="w-40"
          options={RISK_FILTER}
          value={riskLevel}
          onChange={(e) => { setRiskLevel(e.target.value); setPage(1); }}
        />
      </div>
      {isLoading && <LoadingState />}
      {isError && <ErrorState onRetry={refetch} />}
      {!isLoading && !isError && data?.results.length === 0 && (
        <EmptyState
          icon={Users}
          title="No vendors found"
          description="Get started by adding your first vendor"
          actionLabel="Add vendor"
          onAction={() => navigate("/app/vendors/new")}
        />
      )}
      {!isLoading && !isError && data && data.results.length > 0 && (
        <>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Name</TableHeader>
                <TableHeader>Category</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader>Risk</TableHeader>
                <TableHeader>Email</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.results.map((v) => (
                <TableRow key={v.id} onClick={() => navigate(`/app/vendors/${v.id}`)}>
                  <TableCell className="font-medium text-slate-900">{v.name}</TableCell>
                  <TableCell>{v.category || "—"}</TableCell>
                  <TableCell><VendorStatusBadge status={v.status} /></TableCell>
                  <TableCell><RiskBadge level={v.risk_level} /></TableCell>
                  <TableCell>{v.email || "—"}</TableCell>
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
