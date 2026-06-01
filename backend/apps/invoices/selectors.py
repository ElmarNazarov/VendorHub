from django.utils import timezone

from apps.invoices.models import Invoice, InvoiceStatus


class InvoiceSelector:
    @staticmethod
    def list_for_workspace(workspace):
        return Invoice.objects.filter(workspace=workspace).select_related("vendor", "contract")

    @staticmethod
    def get_by_id(*, workspace, invoice_id):
        return Invoice.objects.filter(workspace=workspace, pk=invoice_id).first()

    @staticmethod
    def overdue_for_workspace(workspace):
        today = timezone.now().date()
        return Invoice.objects.filter(
            workspace=workspace,
            status=InvoiceStatus.OVERDUE,
            due_date__lt=today,
        )

    @staticmethod
    def pending_past_due():
        today = timezone.now().date()
        return Invoice.objects.filter(status=InvoiceStatus.PENDING, due_date__lt=today)
