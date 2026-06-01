import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Users, FileText, Receipt, AlertTriangle } from "lucide-react";
import { PageHeader } from "../../shared/components/PageHeader";
import { LoadingState } from "../../shared/components/LoadingState";
import { ErrorState } from "../../shared/components/ErrorState";
import { formatMoney } from "../../shared/utils/formatMoney";
import {
  fetchContractsByStatus,
  fetchDashboardSummary,
  fetchInvoicesDashboard,
  fetchVendorsByRisk,
} from "./api";
import {
  CONTRACT_STATUS_COLORS,
  INVOICE_STATUS_COLORS,
  RISK_LEVEL_COLORS,
} from "../../shared/constants/badges";
import { useCurrentWorkspace } from "../../shared/hooks/useCurrentWorkspace";

const CHART_COLORS = ["#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#64748b"];

function toChartColor(map: Record<string, string>, key: string, index: number): string {
  const tailwind = map[key];
  if (!tailwind) return CHART_COLORS[index % CHART_COLORS.length];
  const match = tailwind.match(/bg-(\w+)-/);
  const colorMap: Record<string, string> = {
    emerald: "#10b981",
    amber: "#f59e0b",
    orange: "#f97316",
    red: "#ef4444",
    blue: "#3b82f6",
    slate: "#64748b",
    purple: "#8b5cf6",
  };
  return colorMap[match?.[1] || ""] || CHART_COLORS[index % CHART_COLORS.length];
}

export function DashboardPage() {
  const { workspaceId } = useCurrentWorkspace();
  const summaryQuery = useQuery({
    queryKey: ["dashboard", "summary", workspaceId],
    queryFn: fetchDashboardSummary,
    enabled: !!workspaceId,
  });
  const contractsQuery = useQuery({
    queryKey: ["dashboard", "contracts", workspaceId],
    queryFn: fetchContractsByStatus,
    enabled: !!workspaceId,
  });
  const invoicesQuery = useQuery({
    queryKey: ["dashboard", "invoices", workspaceId],
    queryFn: fetchInvoicesDashboard,
    enabled: !!workspaceId,
  });
  const vendorsQuery = useQuery({
    queryKey: ["dashboard", "vendors", workspaceId],
    queryFn: fetchVendorsByRisk,
    enabled: !!workspaceId,
  });

  const isLoading =
    summaryQuery.isLoading ||
    contractsQuery.isLoading ||
    invoicesQuery.isLoading ||
    vendorsQuery.isLoading;

  const isError =
    summaryQuery.isError ||
    contractsQuery.isError ||
    invoicesQuery.isError ||
    vendorsQuery.isError;

  if (isLoading) return <LoadingState />;
  if (isError) {
    return (
      <ErrorState
        onRetry={() => {
          summaryQuery.refetch();
          contractsQuery.refetch();
          invoicesQuery.refetch();
          vendorsQuery.refetch();
        }}
      />
    );
  }

  const summary = summaryQuery.data!;
  const contractsData = contractsQuery.data!.map((d, i) => ({
    name: d.status.replace(/_/g, " "),
    value: d.count,
    fill: toChartColor(CONTRACT_STATUS_COLORS, d.status, i),
  }));
  const invoicesByStatus = invoicesQuery.data!.by_status.map((d, i) => ({
    name: d.status.replace(/_/g, " "),
    value: d.count,
    fill: toChartColor(INVOICE_STATUS_COLORS, d.status, i),
  }));
  const invoicesByMonth = invoicesQuery.data!.by_month.map((d) => ({
    month: d.month,
    total: parseFloat(d.total),
  }));
  const vendorsByRisk = vendorsQuery.data!.map((d, i) => ({
    name: d.risk_level,
    value: d.count,
    fill: toChartColor(RISK_LEVEL_COLORS, d.risk_level, i),
  }));

  const stats = [
    { label: "Total Vendors", value: summary.total_vendors, icon: Users, color: "text-brand-600 bg-brand-50" },
    { label: "Active Contracts", value: summary.active_contracts, icon: FileText, color: "text-emerald-600 bg-emerald-50" },
    { label: "Pending Invoices", value: summary.pending_invoices, icon: Receipt, color: "text-blue-600 bg-blue-50" },
    { label: "High Risk Vendors", value: summary.high_risk_vendors, icon: AlertTriangle, color: "text-red-600 bg-red-50" },
  ];

  return (
    <div>
      <PageHeader title="Dashboard" description="Overview of your vendor management workspace" />
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
              </div>
              <div className={`rounded-lg p-3 ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm">
          <span className="text-slate-500">Expiring contracts</span>
          <p className="text-lg font-semibold">{summary.contracts_expiring_soon}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm">
          <span className="text-slate-500">Overdue invoices</span>
          <p className="text-lg font-semibold text-red-600">{summary.overdue_invoices}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm">
          <span className="text-slate-500">Paid invoice total</span>
          <p className="text-lg font-semibold">{formatMoney(summary.paid_invoice_total)}</p>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Contracts by Status">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={contractsData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                {contractsData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Invoices by Status">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={invoicesByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                {invoicesByStatus.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Invoice Totals by Month">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={invoicesByMonth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v: number) => formatMoney(v)} />
              <Bar dataKey="total" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Vendors by Risk Level">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={vendorsByRisk} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={80} />
              <Tooltip />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {vendorsByRisk.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold text-slate-900">{title}</h3>
      {children}
    </div>
  );
}
