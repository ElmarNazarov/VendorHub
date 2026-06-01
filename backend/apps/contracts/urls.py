from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.contracts.views import ContractViewSet, ExpiringContractsView

router = DefaultRouter()
router.register("", ContractViewSet, basename="contract")

urlpatterns = [
    path("expiring/", ExpiringContractsView.as_view(), name="contracts-expiring"),
    path("", include(router.urls)),
]
