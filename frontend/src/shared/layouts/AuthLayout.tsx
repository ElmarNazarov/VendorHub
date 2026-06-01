import { Outlet } from "react-router-dom";
import { Building2 } from "lucide-react";

export function AuthLayout() {
  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 bg-gradient-to-br from-brand-600 to-brand-700 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="flex items-center gap-3 text-white">
          <Building2 className="h-8 w-8" />
          <span className="text-2xl font-bold">VendorHub</span>
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Manage vendors, contracts & invoices</h1>
          <p className="mt-4 text-brand-100">
            A modern workspace for procurement teams to track vendor relationships, contract lifecycles, and invoice payments.
          </p>
        </div>
        <p className="text-sm text-brand-200">© {new Date().getFullYear()} VendorHub</p>
      </div>
      <div className="flex w-full items-center justify-center px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <Building2 className="h-7 w-7 text-brand-600" />
            <span className="text-xl font-bold text-slate-900">VendorHub</span>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
