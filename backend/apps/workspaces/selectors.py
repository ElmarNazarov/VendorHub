from apps.workspaces.models import Workspace, WorkspaceMembership


class WorkspaceSelector:
    @staticmethod
    def list_for_user(user):
        return Workspace.objects.filter(
            memberships__user=user,
            memberships__is_active=True,
        ).distinct()

    @staticmethod
    def get_by_id(workspace_id):
        return Workspace.objects.filter(pk=workspace_id).first()

    @staticmethod
    def get_membership(*, workspace, user):
        return WorkspaceMembership.objects.filter(
            workspace=workspace,
            user=user,
            is_active=True,
        ).first()

    @staticmethod
    def list_members(workspace):
        return WorkspaceMembership.objects.filter(
            workspace=workspace, is_active=True
        ).select_related("user")

    @staticmethod
    def get_member_by_id(workspace, member_id):
        return WorkspaceMembership.objects.filter(workspace=workspace, pk=member_id).first()
