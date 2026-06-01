from apps.activity.services import ActivityLogService
from apps.documents.models import Document
from apps.notifications.models import NotificationType
from apps.notifications.services import NotificationService


class DocumentService:
    @staticmethod
    def upload_document(*, workspace, uploaded_by, **data):
        document = Document.objects.create(workspace=workspace, uploaded_by=uploaded_by, **data)
        ActivityLogService.log(
            workspace=workspace,
            actor=uploaded_by,
            action="document.uploaded",
            entity_type="document",
            entity_id=document.id,
            metadata={"title": document.title},
        )
        DocumentService._notify_upload(document)
        return document

    @staticmethod
    def delete_document(*, document, actor):
        ActivityLogService.log(
            workspace=document.workspace,
            actor=actor,
            action="document.deleted",
            entity_type="document",
            entity_id=document.id,
            metadata={"title": document.title},
        )
        document.delete()

    @staticmethod
    def _notify_upload(document):
        from apps.workspaces.models import WorkspaceMembership

        members = WorkspaceMembership.objects.filter(
            workspace=document.workspace,
            is_active=True,
        ).select_related("user")
        for membership in members:
            NotificationService.create_notification(
                workspace=document.workspace,
                recipient=membership.user,
                title="Document uploaded",
                message=f'Document "{document.title}" was uploaded.',
                type=NotificationType.DOCUMENT_UPLOADED,
            )
