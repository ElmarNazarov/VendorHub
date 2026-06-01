export interface Document {
  id: number;
  workspace: number;
  title: string;
  file: string;
  file_type: string;
  size: number;
  vendor: number | null;
  contract: number | null;
  invoice: number | null;
  uploaded_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface DocumentListParams {
  page?: number;
  search?: string;
  vendor?: number;
  contract?: number;
  invoice?: number;
}
