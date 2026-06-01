import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { Textarea } from "../../shared/components/Textarea";
import { Button } from "../../shared/components/Button";
import { vendorSchema, type VendorFormData } from "./schemas";
import type { Vendor } from "./types";

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "ARCHIVED", label: "Archived" },
];

const RISK_OPTIONS = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

const CATEGORY_OPTIONS = [
  "Cloud Provider", "Software", "Legal", "Accounting", "Marketing",
  "Freelancer", "Hardware", "Consulting", "Other",
].map((c) => ({ value: c, label: c }));

interface VendorFormProps {
  defaultValues?: Partial<Vendor>;
  onSubmit: (data: VendorFormData) => void;
  loading?: boolean;
  submitLabel?: string;
}

export function VendorForm({ defaultValues, onSubmit, loading, submitLabel = "Save" }: VendorFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VendorFormData>({
    resolver: zodResolver(vendorSchema),
    defaultValues: {
      name: defaultValues?.name || "",
      legal_name: defaultValues?.legal_name || "",
      website: defaultValues?.website || "",
      email: defaultValues?.email || "",
      phone: defaultValues?.phone || "",
      country: defaultValues?.country || "",
      city: defaultValues?.city || "",
      address: defaultValues?.address || "",
      tax_id: defaultValues?.tax_id || "",
      status: defaultValues?.status || "ACTIVE",
      risk_level: defaultValues?.risk_level || "LOW",
      category: defaultValues?.category || "",
      notes: defaultValues?.notes || "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Name *" error={errors.name?.message} {...register("name")} />
        <Input label="Legal name" {...register("legal_name")} />
        <Input label="Email" type="email" error={errors.email?.message} {...register("email")} />
        <Input label="Phone" {...register("phone")} />
        <Input label="Website" error={errors.website?.message} {...register("website")} />
        <Select label="Category" options={CATEGORY_OPTIONS} placeholder="Select category" {...register("category")} />
        <Select label="Status" options={STATUS_OPTIONS} {...register("status")} />
        <Select label="Risk level" options={RISK_OPTIONS} {...register("risk_level")} />
        <Input label="Country" {...register("country")} />
        <Input label="City" {...register("city")} />
        <Input label="Tax ID" {...register("tax_id")} />
      </div>
      <Input label="Address" {...register("address")} />
      <Textarea label="Notes" rows={4} {...register("notes")} />
      <div className="flex justify-end">
        <Button type="submit" loading={loading}>{submitLabel}</Button>
      </div>
    </form>
  );
}
