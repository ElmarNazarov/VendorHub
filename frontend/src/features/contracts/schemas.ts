import { z } from "zod";

export const contractSchema = z.object({
  vendor: z.coerce.number().min(1, "Vendor is required"),
  title: z.string().min(1, "Title is required"),
  contract_number: z.string().optional(),
  status: z.enum(["DRAFT", "ACTIVE", "EXPIRING_SOON", "EXPIRED", "TERMINATED"]).default("DRAFT"),
  start_date: z.string().min(1, "Start date is required"),
  end_date: z.string().min(1, "End date is required"),
  renewal_date: z.string().optional(),
  auto_renew: z.boolean().default(false),
  value: z.coerce.number().min(0).default(0),
  currency: z.string().default("USD"),
  description: z.string().optional(),
});

export const renewSchema = z.object({
  end_date: z.string().min(1, "End date is required"),
  renewal_date: z.string().optional(),
});

export type ContractFormData = z.infer<typeof contractSchema>;
export type RenewFormData = z.infer<typeof renewSchema>;
