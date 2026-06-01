import { Navigate, Outlet } from "react-router-dom";
import { STORAGE_KEYS } from "../shared/constants/storage";

export function ProtectedRoute() {
  const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
