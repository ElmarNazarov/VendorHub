from rest_framework import serializers

from apps.activity.models import ActivityLog
from apps.notifications.models import Notification


class ActivityLogDashboardSerializer(serializers.ModelSerializer):
    class Meta:
        model = ActivityLog
        fields = ("id", "action", "entity_type", "entity_id", "metadata", "created_at")


class NotificationDashboardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ("id", "title", "message", "type", "is_read", "created_at")
