from django.contrib.auth import get_user_model
from django.utils.crypto import get_random_string

from apps.core.utils import unique_slug
from apps.workspaces.models import Workspace, WorkspaceMembership, WorkspaceRole

User = get_user_model()


class WorkspaceService:
    @staticmethod
    def create_workspace(*, name: str, created_by):
        slug = unique_slug(name, Workspace)
        workspace = Workspace.objects.create(name=name, slug=slug, created_by=created_by)
        WorkspaceMembership.objects.create(
            workspace=workspace,
            user=created_by,
            role=WorkspaceRole.OWNER,
        )
        return workspace

    @staticmethod
    def update_workspace(*, workspace, name: str):
        workspace.name = name
        workspace.save(update_fields=["name", "updated_at"])
        return workspace

    @staticmethod
    def add_member(*, workspace, email: str, role: str, invited_by):
        user = User.objects.filter(email__iexact=email).first()
        if not user:
            user = User.objects.create_user(email=email.lower(), password=get_random_string(16))
        membership, created = WorkspaceMembership.objects.get_or_create(
            workspace=workspace,
            user=user,
            defaults={"role": role, "is_active": True},
        )
        if not created:
            membership.role = role
            membership.is_active = True
            membership.save(update_fields=["role", "is_active", "updated_at"])
        return membership

    @staticmethod
    def update_member(*, membership, role: str, is_active: bool):
        membership.role = role
        membership.is_active = is_active
        membership.save(update_fields=["role", "is_active", "updated_at"])
        return membership

    @staticmethod
    def remove_member(*, membership):
        membership.is_active = False
        membership.save(update_fields=["is_active", "updated_at"])
