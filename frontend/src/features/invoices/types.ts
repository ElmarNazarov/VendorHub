export type InvoiceStatus = "DRAFT" | "PENDING" | "PAID" | "OVERDUE" | "CANCELLED";

export interface Invoice {
  id: number;
  workspace: number;
  vendor: number;
  vendor_name: string;
  contract: number | null;
  invoice_number: string;
  amount: string;
  currency: string;
  issue_date: string;
  due_date: string;
  paid_date: string | null;
  status: InvoiceStatus;
  file: string | null;
  notes: string;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface InvoiceListParams {
  page?: number;
  search?: string;
  status?: string;
  vendor?: number;
  ordering?: string;
}
