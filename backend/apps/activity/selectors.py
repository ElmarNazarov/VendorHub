from apps.activity.models import ActivityLog


class ActivityLogSelector:
    @staticmethod
    def list_for_workspace(workspace, limit=50):
        return ActivityLog.objects.filter(workspace=workspace).select_related("actor")[:limit]

    @staticmethod
    def list_for_entity(*, workspace, entity_type, entity_id):
        return ActivityLog.objects.filter(
            workspace=workspace,
            entity_type=entity_type,
            entity_id=str(entity_id),
        ).select_related("actor")
