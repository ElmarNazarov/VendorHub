import apiClient from "../../shared/api/client";
import type { PaginatedResponse } from "../../shared/api/types";
import type { Contract, ContractListParams } from "./types";
import type { ContractFormData, RenewFormData } from "./schemas";

export async function fetchContracts(params: ContractListParams = {}): Promise<PaginatedResponse<Contract>> {
  const res = await apiClient.get<PaginatedResponse<Contract>>("/contracts/", { params });
  return res.data;
}

export async function fetchContract(id: number): Promise<Contract> {
  const res = await apiClient.get<Contract>(`/contracts/${id}/`);
  return res.data;
}

export async function createContract(data: ContractFormData): Promise<Contract> {
  const res = await apiClient.post<Contract>("/contracts/", data);
  return res.data;
}

export async function updateContract(id: number, data: Partial<ContractFormData>): Promise<Contract> {
  const res = await apiClient.patch<Contract>(`/contracts/${id}/`, data);
  return res.data;
}

export async function deleteContract(id: number): Promise<void> {
  await apiClient.delete(`/contracts/${id}/`);
}

export async function renewContract(id: number, data: RenewFormData): Promise<Contract> {
  const res = await apiClient.post<Contract>(`/contracts/${id}/renew/`, data);
  return res.data;
}

export async function terminateContract(id: number): Promise<Contract> {
  const res = await apiClient.post<Contract>(`/contracts/${id}/terminate/`);
  return res.data;
}
