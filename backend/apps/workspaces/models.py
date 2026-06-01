from django.conf import settings
from django.db import models

from apps.core.models import TimeStampedModel


class WorkspaceRole(models.TextChoices):
    OWNER = "OWNER", "Owner"
    ADMIN = "ADMIN", "Admin"
    FINANCE = "FINANCE", "Finance"
    LEGAL = "LEGAL", "Legal"
    VIEWER = "VIEWER", "Viewer"


class Workspace(TimeStampedModel):
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="created_workspaces",
    )

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class WorkspaceMembership(TimeStampedModel):
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name="memberships")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="workspace_memberships",
    )
    role = models.CharField(max_length=20, choices=WorkspaceRole.choices)
    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = [("workspace", "user")]
        ordering = ["workspace", "user"]

    def __str__(self):
        return f"{self.user} @ {self.workspace} ({self.role})"
