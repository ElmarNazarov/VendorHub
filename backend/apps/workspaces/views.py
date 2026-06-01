from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.core.permissions import HasWorkspacePermission, IsAuthenticated
from apps.core.workspace_context import bind_workspace_context
from apps.workspaces.models import WorkspaceRole
from apps.workspaces.selectors import WorkspaceSelector
from apps.workspaces.serializers import (
    WorkspaceCreateSerializer,
    WorkspaceMembershipCreateSerializer,
    WorkspaceMembershipSerializer,
    WorkspaceMembershipUpdateSerializer,
    WorkspaceSerializer,
    WorkspaceUpdateSerializer,
)
from apps.workspaces.services import WorkspaceService


class WorkspaceViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = WorkspaceSerializer

    def get_queryset(self):
        return WorkspaceSelector.list_for_user(self.request.user)

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        bind_workspace_context(request)

    def _bind_workspace_from_object(self, request, workspace):
        membership = WorkspaceSelector.get_membership(workspace=workspace, user=request.user)
        if membership:
            request.workspace = workspace
            request.workspace_membership = membership
        return membership

    def get_permissions(self):
        if self.action in ("update", "partial_update"):
            return [IsAuthenticated(), HasWorkspacePermission()]
        return super().get_permissions()

    @property
    def required_permission(self):
        if self.action in ("update", "partial_update"):
            return "manage_workspace"
        return None

    def create(self, request, *args, **kwargs):
        serializer = WorkspaceCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        workspace = WorkspaceService.create_workspace(
            name=serializer.validated_data["name"],
            created_by=request.user,
        )
        return Response(WorkspaceSerializer(workspace).data, status=201)

    def update(self, request, *args, **kwargs):
        workspace = self.get_object()
        serializer = WorkspaceUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        workspace = WorkspaceService.update_workspace(
            workspace=workspace,
            name=serializer.validated_data["name"],
        )
        return Response(WorkspaceSerializer(workspace).data)

    @action(detail=True, methods=["get", "post"], url_path="members")
    def members(self, request, pk=None):
        workspace = self.get_object()
        actor_membership = self._bind_workspace_from_object(request, workspace)
        if request.method == "GET":
            members = WorkspaceSelector.list_members(workspace)
            return Response(WorkspaceMembershipSerializer(members, many=True).data)

        if not actor_membership or actor_membership.role not in (
            WorkspaceRole.OWNER,
            WorkspaceRole.ADMIN,
        ):
            return Response({"detail": "Permission denied."}, status=403)

        serializer = WorkspaceMembershipCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        membership = WorkspaceService.add_member(
            workspace=workspace,
            email=serializer.validated_data["email"],
            role=serializer.validated_data["role"],
            invited_by=request.user,
        )
        return Response(WorkspaceMembershipSerializer(membership).data, status=201)

    @action(
        detail=True,
        methods=["patch", "delete"],
        url_path=r"members/(?P<member_id>[^/.]+)",
    )
    def member_detail(self, request, pk=None, member_id=None):
        workspace = self.get_object()
        actor_membership = self._bind_workspace_from_object(request, workspace)
        membership = WorkspaceSelector.get_member_by_id(workspace, member_id)
        if not membership:
            return Response({"detail": "Not found."}, status=404)

        if not actor_membership or actor_membership.role not in (
            WorkspaceRole.OWNER,
            WorkspaceRole.ADMIN,
        ):
            return Response({"detail": "Permission denied."}, status=403)

        if membership.role == WorkspaceRole.OWNER and actor_membership.role != WorkspaceRole.OWNER:
            return Response({"detail": "Cannot modify owner."}, status=403)

        if request.method == "DELETE":
            if membership.role == WorkspaceRole.OWNER:
                return Response({"detail": "Cannot remove owner."}, status=400)
            WorkspaceService.remove_member(membership=membership)
            return Response(status=204)

        serializer = WorkspaceMembershipUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        membership = WorkspaceService.update_member(
            membership=membership,
            role=data.get("role", membership.role),
            is_active=data.get("is_active", membership.is_active),
        )
        return Response(WorkspaceMembershipSerializer(membership).data)
