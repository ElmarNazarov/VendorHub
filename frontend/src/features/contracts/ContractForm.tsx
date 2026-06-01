import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { Textarea } from "../../shared/components/Textarea";
import { Button } from "../../shared/components/Button";
import { contractSchema, type ContractFormData } from "./schemas";
import { fetchVendors } from "../vendors/api";
import type { Contract } from "./types";

const STATUS_OPTIONS = [
  { value: "DRAFT", label: "Draft" },
  { value: "ACTIVE", label: "Active" },
  { value: "EXPIRING_SOON", label: "Expiring Soon" },
  { value: "EXPIRED", label: "Expired" },
  { value: "TERMINATED", label: "Terminated" },
];

interface ContractFormProps {
  defaultValues?: Partial<Contract>;
  onSubmit: (data: ContractFormData) => void;
  loading?: boolean;
  submitLabel?: string;
}

export function ContractForm({ defaultValues, onSubmit, loading, submitLabel = "Save" }: ContractFormProps) {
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
  } = useForm<ContractFormData>({
    resolver: zodResolver(contractSchema),
    defaultValues: {
      vendor: defaultValues?.vendor,
      title: defaultValues?.title || "",
      contract_number: defaultValues?.contract_number || "",
      status: defaultValues?.status || "DRAFT",
      start_date: defaultValues?.start_date || "",
      end_date: defaultValues?.end_date || "",
      renewal_date: defaultValues?.renewal_date || "",
      auto_renew: defaultValues?.auto_renew || false,
      value: defaultValues?.value ? parseFloat(defaultValues.value) : 0,
      currency: defaultValues?.currency || "USD",
      description: defaultValues?.description || "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Vendor *" options={vendorOptions} placeholder="Select vendor" error={errors.vendor?.message} {...register("vendor")} />
        <Input label="Title *" error={errors.title?.message} {...register("title")} />
        <Input label="Contract number" {...register("contract_number")} />
        <Select label="Status" options={STATUS_OPTIONS} {...register("status")} />
        <Input label="Start date *" type="date" error={errors.start_date?.message} {...register("start_date")} />
        <Input label="End date *" type="date" error={errors.end_date?.message} {...register("end_date")} />
        <Input label="Renewal date" type="date" {...register("renewal_date")} />
        <Input label="Value" type="number" step="0.01" {...register("value")} />
        <Input label="Currency" {...register("currency")} />
        <div className="flex items-center gap-2 pt-6">
          <input type="checkbox" id="auto_renew" {...register("auto_renew")} className="rounded border-slate-300" />
          <label htmlFor="auto_renew" className="text-sm text-slate-700">Auto renew</label>
        </div>
      </div>
      <Textarea label="Description" rows={4} {...register("description")} />
      <div className="flex justify-end">
        <Button type="submit" loading={loading}>{submitLabel}</Button>
      </div>
    </form>
  );
}
