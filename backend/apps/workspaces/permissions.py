from rest_framework.permissions import BasePermission


class IsWorkspaceMember(BasePermission):
    def has_permission(self, request, view):
        workspace = getattr(request, "workspace", None)
        membership = getattr(request, "workspace_membership", None)
        return bool(workspace and membership)
