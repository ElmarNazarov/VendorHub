from rest_framework.views import APIView

from apps.core.exceptions import WorkspaceAccessDeniedError, WorkspaceRequiredError
from apps.core.workspace_context import bind_workspace_context


class WorkspaceAPIView(APIView):
    requires_workspace = True

    def check_permissions(self, request):
        bind_workspace_context(request)
        if getattr(request, "workspace_access_denied", False):
            raise WorkspaceAccessDeniedError()
        if self.requires_workspace and not request.workspace:
            raise WorkspaceRequiredError()
        if self.requires_workspace and not request.workspace_membership:
            raise WorkspaceAccessDeniedError()
        return super().check_permissions(request)
