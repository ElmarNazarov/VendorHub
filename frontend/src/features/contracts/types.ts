export type ContractStatus = "DRAFT" | "ACTIVE" | "EXPIRING_SOON" | "EXPIRED" | "TERMINATED";

export interface Contract {
  id: number;
  workspace: number;
  vendor: number;
  vendor_name: string;
  title: string;
  contract_number: string;
  status: ContractStatus;
  start_date: string;
  end_date: string;
  renewal_date: string | null;
  auto_renew: boolean;
  value: string;
  currency: string;
  owner: number | null;
  description: string;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface ContractListParams {
  page?: number;
  search?: string;
  status?: string;
  vendor?: number;
  ordering?: string;
}
