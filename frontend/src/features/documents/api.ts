import apiClient from "../../shared/api/client";
import type { PaginatedResponse } from "../../shared/api/types";
import type { Document, DocumentListParams } from "./types";

export async function fetchDocuments(params: DocumentListParams = {}): Promise<PaginatedResponse<Document>> {
  const res = await apiClient.get<PaginatedResponse<Document>>("/documents/", { params });
  return res.data;
}

export async function uploadDocument(formData: FormData): Promise<Document> {
  const res = await apiClient.post<Document>("/documents/", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function deleteDocument(id: number): Promise<void> {
  await apiClient.delete(`/documents/${id}/`);
}
