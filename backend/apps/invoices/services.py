from django.utils import timezone

from apps.activity.services import ActivityLogService
from apps.invoices.models import Invoice, InvoiceStatus
from apps.notifications.models import NotificationType
from apps.notifications.services import NotificationService
from apps.workspaces.models import WorkspaceMembership, WorkspaceRole


class InvoiceService:
    @staticmethod
    def create_invoice(*, workspace, created_by, **data):
        invoice = Invoice.objects.create(workspace=workspace, created_by=created_by, **data)
        ActivityLogService.log(
            workspace=workspace,
            actor=created_by,
            action="invoice.created",
            entity_type="invoice",
            entity_id=invoice.id,
            metadata={"invoice_number": invoice.invoice_number},
        )
        return invoice

    @staticmethod
    def update_invoice(*, invoice, actor, **data):
        for key, value in data.items():
            setattr(invoice, key, value)
        invoice.save()
        ActivityLogService.log(
            workspace=invoice.workspace,
            actor=actor,
            action="invoice.updated",
            entity_type="invoice",
            entity_id=invoice.id,
            metadata={"invoice_number": invoice.invoice_number},
        )
        return invoice

    @staticmethod
    def mark_paid(*, invoice, actor):
        invoice.status = InvoiceStatus.PAID
        invoice.paid_date = timezone.now().date()
        invoice.save(update_fields=["status", "paid_date", "updated_at"])
        ActivityLogService.log(
            workspace=invoice.workspace,
            actor=actor,
            action="invoice.paid",
            entity_type="invoice",
            entity_id=invoice.id,
            metadata={"invoice_number": invoice.invoice_number},
        )
        return invoice

    @staticmethod
    def cancel_invoice(*, invoice, actor):
        invoice.status = InvoiceStatus.CANCELLED
        invoice.save(update_fields=["status", "updated_at"])
        ActivityLogService.log(
            workspace=invoice.workspace,
            actor=actor,
            action="invoice.cancelled",
            entity_type="invoice",
            entity_id=invoice.id,
            metadata={"invoice_number": invoice.invoice_number},
        )
        return invoice

    @staticmethod
    def mark_overdue(*, invoice):
        if invoice.status in (InvoiceStatus.PAID, InvoiceStatus.CANCELLED):
            return invoice
        old_status = invoice.status
        invoice.status = InvoiceStatus.OVERDUE
        invoice.save(update_fields=["status", "updated_at"])
        if old_status != InvoiceStatus.OVERDUE:
            ActivityLogService.log(
                workspace=invoice.workspace,
                actor=None,
                action="invoice.updated",
                entity_type="invoice",
                entity_id=invoice.id,
                metadata={
                    "status": InvoiceStatus.OVERDUE,
                    "invoice_number": invoice.invoice_number,
                },
            )
            InvoiceService._notify_overdue(invoice)
        return invoice

    @staticmethod
    def _notify_overdue(invoice):
        roles = [WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.FINANCE]
        members = WorkspaceMembership.objects.filter(
            workspace=invoice.workspace,
            role__in=roles,
            is_active=True,
        ).select_related("user")
        for membership in members:
            NotificationService.create_notification(
                workspace=invoice.workspace,
                recipient=membership.user,
                title="Invoice overdue",
                message=f'Invoice "{invoice.invoice_number}" is overdue.',
                type=NotificationType.INVOICE_OVERDUE,
            )
