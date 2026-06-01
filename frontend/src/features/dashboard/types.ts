export interface DashboardSummary {
  total_vendors: number;
  active_vendors: number;
  high_risk_vendors: number;
  active_contracts: number;
  contracts_expiring_soon: number;
  expired_contracts: number;
  pending_invoices: number;
  overdue_invoices: number;
  paid_invoice_total: string;
  unread_notifications: number;
}

export interface StatusCount {
  status: string;
  count: number;
}

export interface RiskCount {
  risk_level: string;
  count: number;
}

export interface InvoiceByMonth {
  month: string;
  total: string;
}

export interface InvoiceDashboard {
  by_status: StatusCount[];
  by_month: InvoiceByMonth[];
}
