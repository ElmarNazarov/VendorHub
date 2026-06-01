from apps.activity.services import ActivityLogService
from apps.vendors.models import Vendor, VendorStatus


class VendorService:
    @staticmethod
    def create_vendor(*, workspace, created_by, **data):
        vendor = Vendor.objects.create(workspace=workspace, created_by=created_by, **data)
        ActivityLogService.log(
            workspace=workspace,
            actor=created_by,
            action="vendor.created",
            entity_type="vendor",
            entity_id=vendor.id,
            metadata={"name": vendor.name},
        )
        return vendor

    @staticmethod
    def update_vendor(*, vendor, actor, **data):
        for key, value in data.items():
            setattr(vendor, key, value)
        vendor.save()
        ActivityLogService.log(
            workspace=vendor.workspace,
            actor=actor,
            action="vendor.updated",
            entity_type="vendor",
            entity_id=vendor.id,
            metadata={"name": vendor.name},
        )
        return vendor

    @staticmethod
    def archive_vendor(*, vendor, actor):
        vendor.status = VendorStatus.ARCHIVED
        vendor.save(update_fields=["status", "updated_at"])
        ActivityLogService.log(
            workspace=vendor.workspace,
            actor=actor,
            action="vendor.archived",
            entity_type="vendor",
            entity_id=vendor.id,
            metadata={"name": vendor.name},
        )
        return vendor
