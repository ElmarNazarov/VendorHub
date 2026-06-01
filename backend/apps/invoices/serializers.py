from rest_framework import serializers

from apps.invoices.models import Invoice


class InvoiceSerializer(serializers.ModelSerializer):
    vendor_name = serializers.CharField(source="vendor.name", read_only=True)

    class Meta:
        model = Invoice
        fields = (
            "id",
            "workspace",
            "vendor",
            "vendor_name",
            "contract",
            "invoice_number",
            "amount",
            "currency",
            "issue_date",
            "due_date",
            "paid_date",
            "status",
            "file",
            "notes",
            "created_by",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "workspace",
            "created_by",
            "created_at",
            "updated_at",
            "paid_date",
        )
