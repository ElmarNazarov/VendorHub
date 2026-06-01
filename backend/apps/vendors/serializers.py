from rest_framework import serializers

from apps.vendors.models import Vendor


class VendorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vendor
        fields = (
            "id",
            "workspace",
            "name",
            "legal_name",
            "website",
            "email",
            "phone",
            "country",
            "city",
            "address",
            "tax_id",
            "status",
            "risk_level",
            "category",
            "notes",
            "created_by",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "workspace", "created_by", "created_at", "updated_at")
