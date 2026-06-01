from rest_framework.response import Response

from apps.activity.serializers import ActivityLogSerializer
from apps.core.permissions import HasWorkspacePermission, IsAuthenticated
from apps.core.views_base import WorkspaceAPIView
from apps.dashboard.selectors import DashboardSelector
from apps.dashboard.serializers import NotificationDashboardSerializer
from apps.workspaces.permissions import IsWorkspaceMember


class DashboardSummaryView(WorkspaceAPIView):
    permission_classes = [IsAuthenticated, IsWorkspaceMember, HasWorkspacePermission]
    required_permission = "view_reports"

    def get(self, request):
        data = DashboardSelector.summary(workspace=request.workspace, user=request.user)
        return Response(data)


class DashboardVendorsView(WorkspaceAPIView):
    permission_classes = [IsAuthenticated, IsWorkspaceMember, HasWorkspacePermission]
    required_permission = "view_reports"

    def get(self, request):
        return Response(DashboardSelector.vendors_by_risk(workspace=request.workspace))


class DashboardContractsView(WorkspaceAPIView):
    permission_classes = [IsAuthenticated, IsWorkspaceMember, HasWorkspacePermission]
    required_permission = "view_reports"

    def get(self, request):
        return Response(DashboardSelector.contracts_by_status(workspace=request.workspace))


class DashboardInvoicesView(WorkspaceAPIView):
    permission_classes = [IsAuthenticated, IsWorkspaceMember, HasWorkspacePermission]
    required_permission = "view_reports"

    def get(self, request):
        return Response(
            {
                "by_status": DashboardSelector.invoices_by_status(workspace=request.workspace),
                "by_month": DashboardSelector.invoice_totals_by_month(workspace=request.workspace),
            }
        )


class DashboardRecentActivityView(WorkspaceAPIView):
    permission_classes = [IsAuthenticated, IsWorkspaceMember, HasWorkspacePermission]
    required_permission = "view_activity"

    def get(self, request):
        logs = DashboardSelector.recent_activity(workspace=request.workspace)
        notifications = DashboardSelector.recent_notifications(
            workspace=request.workspace, user=request.user
        )
        return Response(
            {
                "activity": ActivityLogSerializer(logs, many=True).data,
                "notifications": NotificationDashboardSerializer(notifications, many=True).data,
            }
        )
