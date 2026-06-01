from django.urls import path

from apps.dashboard.views import (
    DashboardContractsView,
    DashboardInvoicesView,
    DashboardRecentActivityView,
    DashboardSummaryView,
    DashboardVendorsView,
)

urlpatterns = [
    path("summary/", DashboardSummaryView.as_view(), name="dashboard-summary"),
    path("vendors/", DashboardVendorsView.as_view(), name="dashboard-vendors"),
    path("contracts/", DashboardContractsView.as_view(), name="dashboard-contracts"),
    path("invoices/", DashboardInvoicesView.as_view(), name="dashboard-invoices"),
    path(
        "recent-activity/", DashboardRecentActivityView.as_view(), name="dashboard-recent-activity"
    ),
]
