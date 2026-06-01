import django_filters

from apps.vendors.models import Vendor


class VendorFilter(django_filters.FilterSet):
    status = django_filters.CharFilter()
    risk_level = django_filters.CharFilter()
    category = django_filters.CharFilter()

    class Meta:
        model = Vendor
        fields = ["status", "risk_level", "category"]
