import { NavLink } from "react-router-dom";
import {
  Building2,
  LayoutDashboard,
  Users,
  UserCog,
  FileText,
  Receipt,
  FolderOpen,
  Settings,
} from "lucide-react";
import { cn } from "../utils/cn";

const navItems = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/vendors", label: "Vendors", icon: Users },
  { to: "/app/contracts", label: "Contracts", icon: FileText },
  { to: "/app/invoices", label: "Invoices", icon: Receipt },
  { to: "/app/documents", label: "Documents", icon: FolderOpen },
  { to: "/app/settings/workspace", label: "Workspace", icon: Settings },
  { to: "/app/settings/members", label: "Members", icon: UserCog },
];

export function Sidebar() {
  return (
    <aside className="flex w-64 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-6">
        <Building2 className="h-7 w-7 text-brand-600" />
        <span className="text-lg font-bold text-slate-900">VendorHub</span>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-brand-50 text-brand-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
              )
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
