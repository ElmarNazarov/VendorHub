export type VendorStatus = "ACTIVE" | "INACTIVE" | "ARCHIVED";
export type VendorRiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type VendorCategory =
  | "Cloud Provider"
  | "Software"
  | "Legal"
  | "Accounting"
  | "Marketing"
  | "Freelancer"
  | "Hardware"
  | "Consulting"
  | "Other";

export interface Vendor {
  id: number;
  workspace: number;
  name: string;
  legal_name: string;
  website: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  address: string;
  tax_id: string;
  status: VendorStatus;
  risk_level: VendorRiskLevel;
  category: VendorCategory | string;
  notes: string;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface VendorListParams {
  page?: number;
  search?: string;
  status?: string;
  risk_level?: string;
  category?: string;
  ordering?: string;
}
