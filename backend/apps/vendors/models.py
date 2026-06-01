from django.conf import settings
from django.db import models

from apps.core.models import TimeStampedModel


class VendorStatus(models.TextChoices):
    ACTIVE = "ACTIVE", "Active"
    INACTIVE = "INACTIVE", "Inactive"
    ARCHIVED = "ARCHIVED", "Archived"


class VendorRiskLevel(models.TextChoices):
    LOW = "LOW", "Low"
    MEDIUM = "MEDIUM", "Medium"
    HIGH = "HIGH", "High"
    CRITICAL = "CRITICAL", "Critical"


class VendorCategory(models.TextChoices):
    CLOUD_PROVIDER = "Cloud Provider", "Cloud Provider"
    SOFTWARE = "Software", "Software"
    LEGAL = "Legal", "Legal"
    ACCOUNTING = "Accounting", "Accounting"
    MARKETING = "Marketing", "Marketing"
    FREELANCER = "Freelancer", "Freelancer"
    HARDWARE = "Hardware", "Hardware"
    CONSULTING = "Consulting", "Consulting"
    OTHER = "Other", "Other"


class Vendor(TimeStampedModel):
    workspace = models.ForeignKey(
        "workspaces.Workspace", on_delete=models.CASCADE, related_name="vendors"
    )
    name = models.CharField(max_length=255)
    legal_name = models.CharField(max_length=255, blank=True)
    website = models.URLField(blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=50, blank=True)
    country = models.CharField(max_length=100, blank=True)
    city = models.CharField(max_length=100, blank=True)
    address = models.TextField(blank=True)
    tax_id = models.CharField(max_length=100, blank=True)
    status = models.CharField(
        max_length=20, choices=VendorStatus.choices, default=VendorStatus.ACTIVE
    )
    risk_level = models.CharField(
        max_length=20, choices=VendorRiskLevel.choices, default=VendorRiskLevel.LOW
    )
    category = models.CharField(
        max_length=50, choices=VendorCategory.choices, default=VendorCategory.OTHER
    )
    notes = models.TextField(blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="created_vendors",
    )

    class Meta:
        ordering = ["name"]
        indexes = [
            models.Index(fields=["workspace", "status"]),
            models.Index(fields=["workspace", "risk_level"]),
            models.Index(fields=["workspace", "category"]),
        ]

    def __str__(self):
        return self.name
