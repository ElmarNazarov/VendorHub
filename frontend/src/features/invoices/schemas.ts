import { z } from "zod";

export const invoiceSchema = z.object({
  vendor: z.coerce.number().min(1, "Vendor is required"),
  contract: z.coerce.number().optional().nullable(),
  invoice_number: z.string().min(1, "Invoice number is required"),
  amount: z.coerce.number().min(0, "Amount must be positive"),
  currency: z.string().default("USD"),
  issue_date: z.string().min(1, "Issue date is required"),
  due_date: z.string().min(1, "Due date is required"),
  status: z.enum(["DRAFT", "PENDING", "PAID", "OVERDUE", "CANCELLED"]).default("DRAFT"),
  notes: z.string().optional(),
});

export type InvoiceFormData = z.infer<typeof invoiceSchema>;
