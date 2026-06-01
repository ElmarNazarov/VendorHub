from rest_framework import serializers

from apps.contracts.models import Contract


class ContractSerializer(serializers.ModelSerializer):
    vendor_name = serializers.CharField(source="vendor.name", read_only=True)

    class Meta:
        model = Contract
        fields = (
            "id",
            "workspace",
            "vendor",
            "vendor_name",
            "title",
            "contract_number",
            "status",
            "start_date",
            "end_date",
            "renewal_date",
            "auto_renew",
            "value",
            "currency",
            "owner",
            "description",
            "created_by",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "workspace", "created_by", "created_at", "updated_at")


class ContractRenewSerializer(serializers.Serializer):
    end_date = serializers.DateField()
    renewal_date = serializers.DateField(required=False, allow_null=True)
