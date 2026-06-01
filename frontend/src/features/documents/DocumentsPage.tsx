import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FolderOpen, Trash2, Upload } from "lucide-react";
import { deleteDocument, fetchDocuments, uploadDocument } from "./api";
import { PageHeader } from "../../shared/components/PageHeader";
import { Button } from "../../shared/components/Button";
import { Input } from "../../shared/components/Input";
import { Modal } from "../../shared/components/Modal";
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from "../../shared/components/Table";
import { LoadingState } from "../../shared/components/LoadingState";
import { ErrorState } from "../../shared/components/ErrorState";
import { EmptyState } from "../../shared/components/EmptyState";
import { Pagination } from "../../shared/components/Pagination";
import { ConfirmDialog } from "../../shared/components/ConfirmDialog";
import { formatDate } from "../../shared/utils/formatDate";
import { useDebounce } from "../../shared/hooks/useDebounce";
import { useWorkspaceQuery } from "../../shared/hooks/useWorkspaceQuery";

export function DocumentsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [vendorId, setVendorId] = useState("");
  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError, refetch } = useWorkspaceQuery(
    ["documents", page, debouncedSearch],
    () => fetchDocuments({ page, search: debouncedSearch || undefined }),
  );

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file || !title) throw new Error("Title and file are required");
      const formData = new FormData();
      formData.append("title", title);
      formData.append("file", file);
      if (vendorId) formData.append("vendor", vendorId);
      return uploadDocument(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      setUploadOpen(false);
      setTitle("");
      setFile(null);
      setVendorId("");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      setDeleteId(null);
    },
  });

  const totalPages = data ? Math.ceil(data.count / 20) : 1;

  return (
    <div>
      <PageHeader
        title="Documents"
        description="Upload and manage vendor documents"
        actions={
          <Button onClick={() => setUploadOpen(true)}>
            <Upload className="h-4 w-4" />
            Upload
          </Button>
        }
      />
      <div className="mb-4">
        <Input placeholder="Search documents..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>
      {isLoading && <LoadingState />}
      {isError && <ErrorState onRetry={refetch} />}
      {!isLoading && !isError && data?.results.length === 0 && (
        <EmptyState icon={FolderOpen} title="No documents" description="Upload your first document" actionLabel="Upload" onAction={() => setUploadOpen(true)} />
      )}
      {!isLoading && !isError && data && data.results.length > 0 && (
        <>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Title</TableHeader>
                <TableHeader>Type</TableHeader>
                <TableHeader>Size</TableHeader>
                <TableHeader>Uploaded</TableHeader>
                <TableHeader></TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.results.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell className="font-medium">{doc.title}</TableCell>
                  <TableCell>{doc.file_type || "—"}</TableCell>
                  <TableCell>{doc.size ? `${Math.round(doc.size / 1024)} KB` : "—"}</TableCell>
                  <TableCell>{formatDate(doc.created_at)}</TableCell>
                  <TableCell>
                    <button onClick={() => setDeleteId(doc.id)} className="text-red-600 hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination page={page} totalPages={totalPages} totalCount={data.count} onPageChange={setPage} />
        </>
      )}
      <Modal open={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload document">
        <div className="space-y-4">
          <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input label="Vendor ID (required if no contract/invoice)" value={vendorId} onChange={(e) => setVendorId(e.target.value)} />
          <div>
            <label className="block text-sm font-medium text-slate-700">File</label>
            <input type="file" className="mt-1 block w-full text-sm" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setUploadOpen(false)}>Cancel</Button>
            <Button onClick={() => uploadMutation.mutate()} loading={uploadMutation.isPending}>Upload</Button>
          </div>
        </div>
      </Modal>
      <ConfirmDialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Delete document"
        message="This action cannot be undone."
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
