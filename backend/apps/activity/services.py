from apps.activity.models import ActivityLog


class ActivityLogService:
    @staticmethod
    def log(*, workspace, actor, action, entity_type, entity_id, metadata=None):
        return ActivityLog.objects.create(
            workspace=workspace,
            actor=actor,
            action=action,
            entity_type=entity_type,
            entity_id=str(entity_id),
            metadata=metadata or {},
        )
