from apps.workspaces.selectors import WorkspaceSelector


def bind_workspace_context(request):
    request.workspace = None
    request.workspace_membership = None
    request.workspace_access_denied = False
    workspace_id = request.META.get("HTTP_X_WORKSPACE_ID")
    if workspace_id and request.user.is_authenticated:
        workspace = WorkspaceSelector.get_by_id(workspace_id)
        if workspace:
            membership = WorkspaceSelector.get_membership(workspace=workspace, user=request.user)
            if membership:
                request.workspace = workspace
                request.workspace_membership = membership
            else:
                request.workspace = workspace
                request.workspace_access_denied = True
