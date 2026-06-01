from rest_framework.permissions import BasePermission

from apps.workspaces.models import WorkspaceRole

ROLE_PERMISSIONS = {
    WorkspaceRole.OWNER: {
        "manage_workspace",
        "manage_members",
        "manage_vendors",
        "view_vendors",
        "manage_contracts",
        "view_contracts",
        "manage_invoices",
        "view_invoices",
        "manage_documents",
        "view_documents",
        "view_reports",
        "view_activity",
        "view_notifications",
    },
    WorkspaceRole.ADMIN: {
        "manage_vendors",
        "view_vendors",
        "manage_contracts",
        "view_contracts",
        "manage_invoices",
        "view_invoices",
        "manage_documents",
        "view_documents",
        "manage_members",
        "view_reports",
        "view_activity",
        "view_notifications",
    },
    WorkspaceRole.FINANCE: {
        "view_vendors",
        "view_contracts",
        "manage_invoices",
        "upload_invoice_documents",
        "view_reports",
        "view_activity",
        "view_notifications",
    },
    WorkspaceRole.LEGAL: {
        "view_vendors",
        "manage_contracts",
        "upload_contract_documents",
        "view_reports",
        "view_activity",
        "view_notifications",
    },
    WorkspaceRole.VIEWER: {
        "view_vendors",
        "view_contracts",
        "view_invoices",
        "view_documents",
        "view_reports",
        "view_activity",
        "view_notifications",
    },
}


def role_has_permission(role: str, permission: str) -> bool:
    return permission in ROLE_PERMISSIONS.get(role, set())


class IsAuthenticated(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)


class HasWorkspacePermission(BasePermission):
    required_permission = None

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        workspace = getattr(request, "workspace", None)
        membership = getattr(request, "workspace_membership", None)
        if not workspace or not membership:
            return False
        permission = None
        if hasattr(view, "get_required_permission"):
            permission = view.get_required_permission()
        else:
            permission = getattr(view, "required_permission", None) or self.required_permission
        if not permission:
            return True
        return role_has_permission(membership.role, permission)
