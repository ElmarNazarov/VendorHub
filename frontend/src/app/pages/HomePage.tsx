import { useQuery } from "@tanstack/react-query";
import { Activity, CheckCircle2, Loader2, XCircle } from "lucide-react";
import apiClient from "@/shared/api/client";
import { getErrorMessage } from "@/shared/api/errors";
import { cn } from "@/shared/utils/cn";

async function fetchHealth() {
  const { data } = await apiClient.get<{ status: string }>("/health/");
  return data;
}

export function HomePage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["health"],
    queryFn: fetchHealth,
  });

  const isHealthy = data?.status === "ok";

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white font-bold">
            V
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">VendorHub</h1>
            <p className="text-sm text-slate-500">B2B Vendor & Contract Management</p>
          </div>
        </div>

        <p className="text-slate-600 mb-6">
          Milestone 1 foundation — verifying API connectivity and Docker stack.
        </p>

        <div
          className={cn(
            "rounded-xl border p-4 flex items-start gap-3",
            isLoading && "border-slate-200 bg-slate-50",
            isHealthy && "border-emerald-200 bg-emerald-50",
            isError && "border-red-200 bg-red-50",
          )}
        >
          {isLoading && (
            <>
              <Loader2 className="h-5 w-5 text-slate-500 animate-spin shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-slate-700">Checking API health…</p>
                <p className="text-sm text-slate-500 mt-1">Connecting to backend</p>
              </div>
            </>
          )}

          {isHealthy && (
            <>
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-emerald-800">API is healthy</p>
                <p className="text-sm text-emerald-700 mt-1">
                  Backend responded with status: {data.status}
                </p>
              </div>
            </>
          )}

          {isError && (
            <>
              <XCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-800">API unreachable</p>
                <p className="text-sm text-red-700 mt-1">{getErrorMessage(error)}</p>
              </div>
            </>
          )}
        </div>

        <div className="mt-6 flex items-center gap-2 text-xs text-slate-400">
          <Activity className="h-3.5 w-3.5" />
          <span>
            API: {import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1"}
          </span>
        </div>
      </div>
    </div>
  );
}
