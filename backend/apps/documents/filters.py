import django_filters

from apps.documents.models import Document


class DocumentFilter(django_filters.FilterSet):
    vendor = django_filters.NumberFilter(field_name="vendor_id")
    contract = django_filters.NumberFilter(field_name="contract_id")
    invoice = django_filters.NumberFilter(field_name="invoice_id")

    class Meta:
        model = Document
        fields = ["vendor", "contract", "invoice"]
