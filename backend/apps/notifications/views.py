from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.core.permissions import HasWorkspacePermission, IsAuthenticated
from apps.notifications.selectors import NotificationSelector
from apps.notifications.serializers import NotificationSerializer
from apps.notifications.services import NotificationService
from apps.workspaces.permissions import IsWorkspaceMember


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, IsWorkspaceMember, HasWorkspacePermission]
    serializer_class = NotificationSerializer
    required_permission = "view_notifications"

    def get_queryset(self):
        return NotificationSelector.list_for_user(
            workspace=self.request.workspace,
            user=self.request.user,
        )

    @action(detail=True, methods=["post"], url_path="read")
    def mark_read(self, request, pk=None):
        notification = self.get_object()
        NotificationService.mark_read(notification=notification)
        return Response(NotificationSerializer(notification).data)

    @action(detail=False, methods=["post"], url_path="mark-all-read")
    def mark_all_read(self, request):
        NotificationService.mark_all_read(
            workspace=request.workspace,
            recipient=request.user,
        )
        return Response(status=status.HTTP_204_NO_CONTENT)
