import { Badge } from "./Badge";
import {
  VENDOR_STATUS_COLORS,
  RISK_LEVEL_COLORS,
  CONTRACT_STATUS_COLORS,
  INVOICE_STATUS_COLORS,
  WORKSPACE_ROLE_COLORS,
} from "../constants/badges";

function formatLabel(value: string): string {
  return value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function VendorStatusBadge({ status }: { status: string }) {
  return <Badge colorClass={VENDOR_STATUS_COLORS[status] || "bg-slate-100 text-slate-700"}>{formatLabel(status)}</Badge>;
}

export function RiskBadge({ level }: { level: string }) {
  return <Badge colorClass={RISK_LEVEL_COLORS[level] || "bg-slate-100 text-slate-700"}>{formatLabel(level)}</Badge>;
}

export function ContractStatusBadge({ status }: { status: string }) {
  return <Badge colorClass={CONTRACT_STATUS_COLORS[status] || "bg-slate-100 text-slate-700"}>{formatLabel(status)}</Badge>;
}

export function InvoiceStatusBadge({ status }: { status: string }) {
  return <Badge colorClass={INVOICE_STATUS_COLORS[status] || "bg-slate-100 text-slate-700"}>{formatLabel(status)}</Badge>;
}

export function RoleBadge({ role }: { role: string }) {
  return <Badge colorClass={WORKSPACE_ROLE_COLORS[role] || "bg-slate-100 text-slate-700"}>{formatLabel(role)}</Badge>;
}
