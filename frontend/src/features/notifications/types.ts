export type NotificationType =
  | "CONTRACT_EXPIRING"
  | "INVOICE_OVERDUE"
  | "VENDOR_RISK_UPDATED"
  | "DOCUMENT_UPLOADED"
  | "MEMBER_ADDED"
  | "SYSTEM";

export interface Notification {
  id: number;
  workspace: number;
  title: string;
  message: string;
  type: NotificationType;
  is_read: boolean;
  created_at: string;
  read_at: string | null;
}
