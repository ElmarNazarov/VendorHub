from django.conf import settings
from django.db import models


class NotificationType(models.TextChoices):
    CONTRACT_EXPIRING = "CONTRACT_EXPIRING", "Contract Expiring"
    INVOICE_OVERDUE = "INVOICE_OVERDUE", "Invoice Overdue"
    VENDOR_RISK_UPDATED = "VENDOR_RISK_UPDATED", "Vendor Risk Updated"
    DOCUMENT_UPLOADED = "DOCUMENT_UPLOADED", "Document Uploaded"
    MEMBER_ADDED = "MEMBER_ADDED", "Member Added"
    SYSTEM = "SYSTEM", "System"


class Notification(models.Model):
    workspace = models.ForeignKey(
        "workspaces.Workspace", on_delete=models.CASCADE, related_name="notifications"
    )
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    title = models.CharField(max_length=255)
    message = models.TextField()
    type = models.CharField(max_length=50, choices=NotificationType.choices)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    read_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["recipient", "is_read"]),
            models.Index(fields=["workspace", "-created_at"]),
        ]
