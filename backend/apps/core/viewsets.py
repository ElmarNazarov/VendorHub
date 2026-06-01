from rest_framework import viewsets

from apps.core.exceptions import WorkspaceAccessDeniedError, WorkspaceRequiredError
from apps.core.permissions import HasWorkspacePermission, IsAuthenticated
from apps.core.workspace_context import bind_workspace_context
from apps.workspaces.permissions import IsWorkspaceMember


class WorkspaceScopedViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsWorkspaceMember, HasWorkspacePermission]
    required_permission = None
    search_fields = []
    ordering_fields = []
    ordering = ["-created_at"]

    def check_permissions(self, request):
        bind_workspace_context(request)
        if getattr(request, "workspace_access_denied", False):
            raise WorkspaceAccessDeniedError()
        if self.requires_workspace and not request.workspace:
            raise WorkspaceRequiredError()
        if self.requires_workspace and not request.workspace_membership:
            raise WorkspaceAccessDeniedError()
        return super().check_permissions(request)

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)

    @property
    def requires_workspace(self):
        return True

    def get_queryset(self):
        return self.queryset.filter(workspace=self.request.workspace)
