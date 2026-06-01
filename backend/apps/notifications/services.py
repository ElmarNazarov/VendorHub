from django.utils import timezone

from apps.notifications.models import Notification


class NotificationService:
    @staticmethod
    def create_notification(*, workspace, recipient, title, message, type):
        return Notification.objects.create(
            workspace=workspace,
            recipient=recipient,
            title=title,
            message=message,
            type=type,
        )

    @staticmethod
    def mark_read(*, notification):
        notification.is_read = True
        notification.read_at = timezone.now()
        notification.save(update_fields=["is_read", "read_at"])
        return notification

    @staticmethod
    def mark_all_read(*, workspace, recipient):
        return Notification.objects.filter(
            workspace=workspace,
            recipient=recipient,
            is_read=False,
        ).update(is_read=True, read_at=timezone.now())
