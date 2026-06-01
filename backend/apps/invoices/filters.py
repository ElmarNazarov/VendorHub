import django_filters

from apps.invoices.models import Invoice


class InvoiceFilter(django_filters.FilterSet):
    status = django_filters.CharFilter()
    vendor = django_filters.NumberFilter(field_name="vendor_id")
    contract = django_filters.NumberFilter(field_name="contract_id")
    due_date = django_filters.DateFilter()
    due_date__lte = django_filters.DateFilter(field_name="due_date", lookup_expr="lte")

    class Meta:
        model = Invoice
        fields = ["status", "vendor", "contract", "due_date"]
