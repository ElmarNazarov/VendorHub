from rest_framework import serializers

from apps.accounts.serializers import UserSerializer
from apps.activity.models import ActivityLog


class ActivityLogSerializer(serializers.ModelSerializer):
    actor = UserSerializer(read_only=True)

    class Meta:
        model = ActivityLog
        fields = (
            "id",
            "workspace",
            "actor",
            "action",
            "entity_type",
            "entity_id",
            "metadata",
            "created_at",
        )
        read_only_fields = fields
