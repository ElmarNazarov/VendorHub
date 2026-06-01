from rest_framework import status
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.activity.selectors import ActivityLogSelector
from apps.activity.serializers import ActivityLogSerializer
from apps.contracts.serializers import ContractSerializer
from apps.core.viewsets import WorkspaceScopedViewSet
from apps.documents.serializers import DocumentSerializer
from apps.invoices.serializers import InvoiceSerializer
from apps.vendors.filters import VendorFilter
from apps.vendors.models import Vendor
from apps.vendors.serializers import VendorSerializer
from apps.vendors.services import VendorService


class VendorViewSet(WorkspaceScopedViewSet):
    queryset = Vendor.objects.all()
    serializer_class = VendorSerializer
    filterset_class = VendorFilter
    search_fields = ["name", "legal_name", "email"]
    ordering_fields = ["name", "created_at", "risk_level"]
    ordering = ["name"]

    def get_required_permission(self):
        if self.action in ("list", "retrieve", "activity", "contracts", "invoices", "documents"):
            return "view_vendors"
        if self.action == "archive":
            return "manage_vendors"
        if self.action in ("create", "update", "partial_update", "destroy"):
            return "manage_vendors"
        return "view_vendors"

    @property
    def required_permission(self):
        return self.get_required_permission()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        vendor = VendorService.create_vendor(
            workspace=request.workspace,
            created_by=request.user,
            **serializer.validated_data,
        )
        return Response(VendorSerializer(vendor).data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        vendor = self.get_object()
        serializer = self.get_serializer(
            vendor, data=request.data, partial=kwargs.get("partial", False)
        )
        serializer.is_valid(raise_exception=True)
        vendor = VendorService.update_vendor(
            vendor=vendor,
            actor=request.user,
            **serializer.validated_data,
        )
        return Response(VendorSerializer(vendor).data)

    def destroy(self, request, *args, **kwargs):
        vendor = self.get_object()
        VendorService.archive_vendor(vendor=vendor, actor=request.user)
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["post"])
    def archive(self, request, pk=None):
        vendor = self.get_object()
        vendor = VendorService.archive_vendor(vendor=vendor, actor=request.user)
        return Response(VendorSerializer(vendor).data)

    @action(detail=True, methods=["get"])
    def activity(self, request, pk=None):
        vendor = self.get_object()
        logs = ActivityLogSelector.list_for_entity(
            workspace=request.workspace,
            entity_type="vendor",
            entity_id=vendor.id,
        )
        return Response(ActivityLogSerializer(logs, many=True).data)

    @action(detail=True, methods=["get"])
    def contracts(self, request, pk=None):
        vendor = self.get_object()
        from apps.contracts.models import Contract

        qs = Contract.objects.filter(workspace=request.workspace, vendor=vendor)
        return Response(ContractSerializer(qs, many=True).data)

    @action(detail=True, methods=["get"])
    def invoices(self, request, pk=None):
        vendor = self.get_object()
        from apps.invoices.models import Invoice

        qs = Invoice.objects.filter(workspace=request.workspace, vendor=vendor)
        return Response(InvoiceSerializer(qs, many=True).data)

    @action(detail=True, methods=["get"])
    def documents(self, request, pk=None):
        vendor = self.get_object()
        from apps.documents.models import Document

        qs = Document.objects.filter(workspace=request.workspace, vendor=vendor)
        return Response(DocumentSerializer(qs, many=True).data)
