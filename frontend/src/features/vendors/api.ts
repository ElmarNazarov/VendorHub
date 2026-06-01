import apiClient from "../../shared/api/client";
import type { PaginatedResponse } from "../../shared/api/types";
import type { Vendor, VendorListParams } from "./types";
import type { VendorFormData } from "./schemas";
import type { Contract } from "../contracts/types";
import type { Invoice } from "../invoices/types";
import type { Document } from "../documents/types";

export async function fetchVendors(params: VendorListParams = {}): Promise<PaginatedResponse<Vendor>> {
  const res = await apiClient.get<PaginatedResponse<Vendor>>("/vendors/", { params });
  return res.data;
}

export async function fetchVendor(id: number): Promise<Vendor> {
  const res = await apiClient.get<Vendor>(`/vendors/${id}/`);
  return res.data;
}

export async function createVendor(data: VendorFormData): Promise<Vendor> {
  const res = await apiClient.post<Vendor>("/vendors/", data);
  return res.data;
}

export async function updateVendor(id: number, data: Partial<VendorFormData>): Promise<Vendor> {
  const res = await apiClient.patch<Vendor>(`/vendors/${id}/`, data);
  return res.data;
}

export async function deleteVendor(id: number): Promise<void> {
  await apiClient.delete(`/vendors/${id}/`);
}

export async function archiveVendor(id: number): Promise<Vendor> {
  const res = await apiClient.post<Vendor>(`/vendors/${id}/archive/`);
  return res.data;
}

export async function fetchVendorContracts(id: number): Promise<Contract[]> {
  const res = await apiClient.get<Contract[]>(`/vendors/${id}/contracts/`);
  return res.data;
}

export async function fetchVendorInvoices(id: number): Promise<Invoice[]> {
  const res = await apiClient.get<Invoice[]>(`/vendors/${id}/invoices/`);
  return res.data;
}

export async function fetchVendorDocuments(id: number): Promise<Document[]> {
  const res = await apiClient.get<Document[]>(`/vendors/${id}/documents/`);
  return res.data;
}
