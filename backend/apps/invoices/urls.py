from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.invoices.views import InvoiceViewSet, OverdueInvoicesView

router = DefaultRouter()
router.register("", InvoiceViewSet, basename="invoice")

urlpatterns = [
    path("overdue/", OverdueInvoicesView.as_view(), name="invoices-overdue"),
    path("", include(router.urls)),
]
