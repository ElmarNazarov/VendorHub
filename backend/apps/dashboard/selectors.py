from datetime import timedelta
from decimal import Decimal

from django.db.models import Count, Sum
from django.db.models.functions import TruncMonth
from django.utils import timezone

from apps.activity.models import ActivityLog
from apps.contracts.models import Contract, ContractStatus
from apps.invoices.models import Invoice, InvoiceStatus
from apps.notifications.models import Notification
from apps.vendors.models import Vendor, VendorRiskLevel, VendorStatus


class DashboardSelector:
    @staticmethod
    def summary(*, workspace, user):
        vendors = Vendor.objects.filter(workspace=workspace)
        contracts = Contract.objects.filter(workspace=workspace)
        invoices = Invoice.objects.filter(workspace=workspace)
        paid_total = invoices.filter(status=InvoiceStatus.PAID).aggregate(total=Sum("amount"))[
            "total"
        ] or Decimal("0")
        return {
            "total_vendors": vendors.count(),
            "active_vendors": vendors.filter(status=VendorStatus.ACTIVE).count(),
            "high_risk_vendors": vendors.filter(
                risk_level__in=[VendorRiskLevel.HIGH, VendorRiskLevel.CRITICAL]
            ).count(),
            "active_contracts": contracts.filter(status=ContractStatus.ACTIVE).count(),
            "contracts_expiring_soon": contracts.filter(
                status=ContractStatus.EXPIRING_SOON
            ).count(),
            "expired_contracts": contracts.filter(status=ContractStatus.EXPIRED).count(),
            "pending_invoices": invoices.filter(status=InvoiceStatus.PENDING).count(),
            "overdue_invoices": invoices.filter(status=InvoiceStatus.OVERDUE).count(),
            "paid_invoice_total": str(paid_total),
            "unread_notifications": Notification.objects.filter(
                workspace=workspace, recipient=user, is_read=False
            ).count(),
        }

    @staticmethod
    def vendors_by_risk(*, workspace):
        qs = (
            Vendor.objects.filter(workspace=workspace)
            .values("risk_level")
            .annotate(count=Count("id"))
            .order_by("risk_level")
        )
        return [{"risk_level": row["risk_level"], "count": row["count"]} for row in qs]

    @staticmethod
    def contracts_by_status(*, workspace):
        qs = (
            Contract.objects.filter(workspace=workspace)
            .values("status")
            .annotate(count=Count("id"))
            .order_by("status")
        )
        return [{"status": row["status"], "count": row["count"]} for row in qs]

    @staticmethod
    def invoices_by_status(*, workspace):
        qs = (
            Invoice.objects.filter(workspace=workspace)
            .values("status")
            .annotate(count=Count("id"))
            .order_by("status")
        )
        return [{"status": row["status"], "count": row["count"]} for row in qs]

    @staticmethod
    def invoice_totals_by_month(*, workspace, months=6):
        since = timezone.now().date().replace(day=1) - timedelta(days=months * 31)
        qs = (
            Invoice.objects.filter(
                workspace=workspace, status=InvoiceStatus.PAID, paid_date__gte=since
            )
            .annotate(month=TruncMonth("paid_date"))
            .values("month")
            .annotate(total=Sum("amount"))
            .order_by("month")
        )
        return [{"month": row["month"].strftime("%Y-%m"), "total": str(row["total"])} for row in qs]

    @staticmethod
    def recent_activity(*, workspace, limit=10):
        return ActivityLog.objects.filter(workspace=workspace).select_related("actor")[:limit]

    @staticmethod
    def recent_notifications(*, workspace, user, limit=5):
        return Notification.objects.filter(workspace=workspace, recipient=user)[:limit]
