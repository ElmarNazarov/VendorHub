import { createBrowserRouter, Navigate } from "react-router-dom";
import { AuthLayout } from "../shared/layouts/AuthLayout";
import { AppLayout } from "../shared/layouts/AppLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { LoginPage } from "../features/auth/LoginPage";
import { RegisterPage } from "../features/auth/RegisterPage";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { VendorListPage } from "../features/vendors/VendorListPage";
import { VendorCreatePage } from "../features/vendors/VendorCreatePage";
import { VendorDetailPage } from "../features/vendors/VendorDetailPage";
import { VendorEditPage } from "../features/vendors/VendorEditPage";
import { ContractListPage } from "../features/contracts/ContractListPage";
import { ContractCreatePage } from "../features/contracts/ContractCreatePage";
import { ContractDetailPage } from "../features/contracts/ContractDetailPage";
import { ContractEditPage } from "../features/contracts/ContractEditPage";
import { InvoiceListPage } from "../features/invoices/InvoiceListPage";
import { InvoiceCreatePage } from "../features/invoices/InvoiceCreatePage";
import { InvoiceDetailPage } from "../features/invoices/InvoiceDetailPage";
import { InvoiceEditPage } from "../features/invoices/InvoiceEditPage";
import { DocumentsPage } from "../features/documents/DocumentsPage";
import { WorkspaceSettingsPage } from "../features/settings/WorkspaceSettingsPage";
import { MembersSettingsPage } from "../features/settings/MembersSettingsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/app/dashboard" replace />,
  },
  {
    element: <AuthLayout />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: "/app/dashboard", element: <DashboardPage /> },
          { path: "/app/vendors", element: <VendorListPage /> },
          { path: "/app/vendors/new", element: <VendorCreatePage /> },
          { path: "/app/vendors/:id", element: <VendorDetailPage /> },
          { path: "/app/vendors/:id/edit", element: <VendorEditPage /> },
          { path: "/app/contracts", element: <ContractListPage /> },
          { path: "/app/contracts/new", element: <ContractCreatePage /> },
          { path: "/app/contracts/:id", element: <ContractDetailPage /> },
          { path: "/app/contracts/:id/edit", element: <ContractEditPage /> },
          { path: "/app/invoices", element: <InvoiceListPage /> },
          { path: "/app/invoices/new", element: <InvoiceCreatePage /> },
          { path: "/app/invoices/:id", element: <InvoiceDetailPage /> },
          { path: "/app/invoices/:id/edit", element: <InvoiceEditPage /> },
          { path: "/app/documents", element: <DocumentsPage /> },
          { path: "/app/settings/workspace", element: <WorkspaceSettingsPage /> },
          { path: "/app/settings/members", element: <MembersSettingsPage /> },
        ],
      },
    ],
  },
]);
