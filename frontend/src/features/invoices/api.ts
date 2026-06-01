import apiClient from "../../shared/api/client";
import type { PaginatedResponse } from "../../shared/api/types";
import type { Invoice, InvoiceListParams } from "./types";
import type { InvoiceFormData } from "./schemas";

export async function fetchInvoices(params: InvoiceListParams = {}): Promise<PaginatedResponse<Invoice>> {
  const res = await apiClient.get<PaginatedResponse<Invoice>>("/invoices/", { params });
  return res.data;
}

export async function fetchInvoice(id: number): Promise<Invoice> {
  const res = await apiClient.get<Invoice>(`/invoices/${id}/`);
  return res.data;
}

export async function createInvoice(data: InvoiceFormData): Promise<Invoice> {
  const res = await apiClient.post<Invoice>("/invoices/", data);
  return res.data;
}

export async function updateInvoice(id: number, data: Partial<InvoiceFormData>): Promise<Invoice> {
  const res = await apiClient.patch<Invoice>(`/invoices/${id}/`, data);
  return res.data;
}

export async function deleteInvoice(id: number): Promise<void> {
  await apiClient.delete(`/invoices/${id}/`);
}

export async function markInvoicePaid(id: number): Promise<Invoice> {
  const res = await apiClient.post<Invoice>(`/invoices/${id}/mark-paid/`);
  return res.data;
}

export async function cancelInvoice(id: number): Promise<Invoice> {
  const res = await apiClient.post<Invoice>(`/invoices/${id}/cancel/`);
  return res.data;
}
