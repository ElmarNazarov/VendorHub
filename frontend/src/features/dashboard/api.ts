import apiClient from "../../shared/api/client";
import type { DashboardSummary, InvoiceDashboard, RiskCount, StatusCount } from "./types";

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const res = await apiClient.get<DashboardSummary>("/dashboard/summary/");
  return res.data;
}

export async function fetchContractsByStatus(): Promise<StatusCount[]> {
  const res = await apiClient.get<StatusCount[]>("/dashboard/contracts/");
  return res.data;
}

export async function fetchInvoicesDashboard(): Promise<InvoiceDashboard> {
  const res = await apiClient.get<InvoiceDashboard>("/dashboard/invoices/");
  return res.data;
}

export async function fetchVendorsByRisk(): Promise<RiskCount[]> {
  const res = await apiClient.get<RiskCount[]>("/dashboard/vendors/");
  return res.data;
}
