from rest_framework import serializers

from apps.documents.models import Document


class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = (
            "id",
            "workspace",
            "vendor",
            "contract",
            "invoice",
            "uploaded_by",
            "title",
            "file",
            "file_type",
            "size",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "workspace",
            "uploaded_by",
            "file_type",
            "size",
            "created_at",
            "updated_at",
        )

    def validate(self, attrs):
        vendor = attrs.get("vendor") or getattr(self.instance, "vendor", None)
        contract = attrs.get("contract") or getattr(self.instance, "contract", None)
        invoice = attrs.get("invoice") or getattr(self.instance, "invoice", None)
        if not any([vendor, contract, invoice]):
            raise serializers.ValidationError(
                "Document must be attached to a vendor, contract, or invoice."
            )
        return attrs
