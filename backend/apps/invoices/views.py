from rest_framework import status
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.core.permissions import HasWorkspacePermission, IsAuthenticated
from apps.core.views_base import WorkspaceAPIView
from apps.core.viewsets import WorkspaceScopedViewSet
from apps.invoices.filters import InvoiceFilter
from apps.invoices.models import Invoice
from apps.invoices.selectors import InvoiceSelector
from apps.invoices.serializers import InvoiceSerializer
from apps.invoices.services import InvoiceService
from apps.workspaces.permissions import IsWorkspaceMember


class InvoiceViewSet(WorkspaceScopedViewSet):
    queryset = Invoice.objects.all()
    serializer_class = InvoiceSerializer
    filterset_class = InvoiceFilter
    search_fields = ["invoice_number"]
    ordering_fields = ["due_date", "created_at", "amount"]
    ordering = ["-created_at"]

    def get_required_permission(self):
        if self.action in ("list", "retrieve"):
            return "view_invoices"
        return "manage_invoices"

    @property
    def required_permission(self):
        return self.get_required_permission()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        invoice = InvoiceService.create_invoice(
            workspace=request.workspace,
            created_by=request.user,
            **serializer.validated_data,
        )
        return Response(InvoiceSerializer(invoice).data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        invoice = self.get_object()
        serializer = self.get_serializer(
            invoice, data=request.data, partial=kwargs.get("partial", False)
        )
        serializer.is_valid(raise_exception=True)
        invoice = InvoiceService.update_invoice(
            invoice=invoice,
            actor=request.user,
            **serializer.validated_data,
        )
        return Response(InvoiceSerializer(invoice).data)

    @action(detail=True, methods=["post"], url_path="mark-paid")
    def mark_paid(self, request, pk=None):
        invoice = self.get_object()
        invoice = InvoiceService.mark_paid(invoice=invoice, actor=request.user)
        return Response(InvoiceSerializer(invoice).data)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        invoice = self.get_object()
        invoice = InvoiceService.cancel_invoice(invoice=invoice, actor=request.user)
        return Response(InvoiceSerializer(invoice).data)


class OverdueInvoicesView(WorkspaceAPIView):
    permission_classes = [IsAuthenticated, IsWorkspaceMember, HasWorkspacePermission]
    required_permission = "view_invoices"

    def get(self, request):
        invoices = InvoiceSelector.overdue_for_workspace(request.workspace)
        return Response(InvoiceSerializer(invoices, many=True).data)
