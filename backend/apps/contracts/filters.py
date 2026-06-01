import django_filters

from apps.contracts.models import Contract


class ContractFilter(django_filters.FilterSet):
    status = django_filters.CharFilter()
    vendor = django_filters.NumberFilter(field_name="vendor_id")
    renewal_date = django_filters.DateFilter()
    renewal_date__lte = django_filters.DateFilter(field_name="renewal_date", lookup_expr="lte")
    end_date = django_filters.DateFilter()
    end_date__lte = django_filters.DateFilter(field_name="end_date", lookup_expr="lte")

    class Meta:
        model = Contract
        fields = ["status", "vendor", "renewal_date", "end_date"]
