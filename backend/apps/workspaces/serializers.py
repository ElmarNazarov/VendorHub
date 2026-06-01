from rest_framework import serializers

from apps.accounts.serializers import UserSerializer
from apps.workspaces.models import Workspace, WorkspaceMembership, WorkspaceRole


class WorkspaceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Workspace
        fields = ("id", "name", "slug", "created_by", "created_at", "updated_at")
        read_only_fields = ("id", "slug", "created_by", "created_at", "updated_at")


class WorkspaceCreateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255)


class WorkspaceUpdateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255)


class WorkspaceMembershipSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_email = serializers.EmailField(write_only=True, required=False)

    class Meta:
        model = WorkspaceMembership
        fields = (
            "id",
            "workspace",
            "user",
            "user_email",
            "role",
            "is_active",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "workspace", "user", "created_at", "updated_at")


class WorkspaceMembershipCreateSerializer(serializers.Serializer):
    email = serializers.EmailField()
    role = serializers.ChoiceField(choices=WorkspaceRole.choices)


class WorkspaceMembershipUpdateSerializer(serializers.Serializer):
    role = serializers.ChoiceField(choices=WorkspaceRole.choices, required=False)
    is_active = serializers.BooleanField(required=False)
