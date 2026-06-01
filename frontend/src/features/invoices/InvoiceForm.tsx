import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { Textarea } from "../../shared/components/Textarea";
import { Button } from "../../shared/components/Button";
import { invoiceSchema, type InvoiceFormData } from "./schemas";
import { fetchVendors } from "../vendors/api";
import type { Invoice } from "./types";

const STATUS_OPTIONS = [
  { value: "DRAFT", label: "Draft" },
  { value: "PENDING", label: "Pending" },
  { value: "PAID", label: "Paid" },
  { value: "OVERDUE", label: "Overdue" },
  { value: "CANCELLED", label: "Cancelled" },
];

interface InvoiceFormProps {
  defaultValues?: Partial<Invoice>;
  onSubmit: (data: InvoiceFormData) => void;
  loading?: boolean;
  submitLabel?: string;
}

export function InvoiceForm({ defaultValues, onSubmit, loading, submitLabel = "Save" }: InvoiceFormProps) {
  const { data: vendorsData } = useQuery({
    queryKey: ["vendors", "all"],
    queryFn: () => fetchVendors({ page: 1 }),
  });

  const vendorOptions = (vendorsData?.results || []).map((v) => ({
    value: String(v.id),
    label: v.name,
  }));

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      vendor: defaultValues?.vendor,
      contract: defaultValues?.contract ?? undefined,
      invoice_number: defaultValues?.invoice_number || "",
      amount: defaultValues?.amount ? parseFloat(defaultValues.amount) : 0,
      currency: defaultValues?.currency || "USD",
      issue_date: defaultValues?.issue_date || "",
      due_date: defaultValues?.due_date || "",
      status: defaultValues?.status || "DRAFT",
      notes: defaultValues?.notes || "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Vendor *" options={vendorOptions} placeholder="Select vendor" error={errors.vendor?.message} {...register("vendor")} />
        <Input label="Invoice number *" error={errors.invoice_number?.message} {...register("invoice_number")} />
        <Input label="Amount *" type="number" step="0.01" error={errors.amount?.message} {...register("amount")} />
        <Input label="Currency" {...register("currency")} />
        <Input label="Issue date *" type="date" error={errors.issue_date?.message} {...register("issue_date")} />
        <Input label="Due date *" type="date" error={errors.due_date?.message} {...register("due_date")} />
        <Select label="Status" options={STATUS_OPTIONS} {...register("status")} />
        <Input label="Contract ID" type="number" {...register("contract")} />
      </div>
      <Textarea label="Notes" rows={3} {...register("notes")} />
      <div className="flex justify-end">
        <Button type="submit" loading={loading}>{submitLabel}</Button>
      </div>
    </form>
  );
}
