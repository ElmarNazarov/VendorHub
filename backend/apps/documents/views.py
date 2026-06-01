from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from apps.core.viewsets import WorkspaceScopedViewSet
from apps.documents.filters import DocumentFilter
from apps.documents.models import Document
from apps.documents.serializers import DocumentSerializer
from apps.documents.services import DocumentService


class DocumentViewSet(WorkspaceScopedViewSet):
    queryset = Document.objects.all()
    serializer_class = DocumentSerializer
    filterset_class = DocumentFilter
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    search_fields = ["title"]
    ordering = ["-created_at"]
    http_method_names = ["get", "post", "delete", "head", "options"]

    def get_required_permission(self):
        if self.action in ("list", "retrieve"):
            return "view_documents"
        if self.action == "destroy":
            return "manage_documents"
        return "manage_documents"

    @property
    def required_permission(self):
        return self.get_required_permission()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        document = DocumentService.upload_document(
            workspace=request.workspace,
            uploaded_by=request.user,
            **serializer.validated_data,
        )
        return Response(DocumentSerializer(document).data, status=status.HTTP_201_CREATED)

    def destroy(self, request, *args, **kwargs):
        document = self.get_object()
        DocumentService.delete_document(document=document, actor=request.user)
        return Response(status=status.HTTP_204_NO_CONTENT)
