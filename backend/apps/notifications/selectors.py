from apps.notifications.models import Notification


class NotificationSelector:
    @staticmethod
    def list_for_user(*, workspace, user):
        return Notification.objects.filter(workspace=workspace, recipient=user)

    @staticmethod
    def unread_count(*, workspace, user):
        return Notification.objects.filter(
            workspace=workspace, recipient=user, is_read=False
        ).count()

    @staticmethod
    def get_by_id(*, workspace, user, notification_id):
        return Notification.objects.filter(
            workspace=workspace, recipient=user, pk=notification_id
        ).first()
