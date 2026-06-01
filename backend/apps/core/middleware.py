from apps.workspaces.selectors import WorkspaceSelector


class WorkspaceMiddleware:
    HEADER = "HTTP_X_WORKSPACE_ID"

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        request.workspace = None
        request.workspace_membership = None

        workspace_id = request.META.get(self.HEADER)
        if workspace_id and request.user.is_authenticated:
            workspace = WorkspaceSelector.get_by_id(workspace_id)
            if workspace:
                membership = WorkspaceSelector.get_membership(
                    workspace=workspace, user=request.user
                )
                if membership:
                    request.workspace = workspace
                    request.workspace_membership = membership

        return self.get_response(request)
