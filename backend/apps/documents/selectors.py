from apps.documents.models import Document


class DocumentSelector:
    @staticmethod
    def list_for_workspace(workspace):
        return Document.objects.filter(workspace=workspace).select_related(
            "vendor", "contract", "invoice", "uploaded_by"
        )

    @staticmethod
    def get_by_id(*, workspace, document_id):
        return Document.objects.filter(workspace=workspace, pk=document_id).first()
