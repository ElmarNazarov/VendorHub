from apps.activity.services import ActivityLogService
from apps.contracts.models import Contract, ContractStatus
from apps.notifications.models import NotificationType
from apps.notifications.services import NotificationService
from apps.workspaces.models import WorkspaceMembership, WorkspaceRole


class ContractService:
    @staticmethod
    def create_contract(*, workspace, created_by, **data):
        contract = Contract.objects.create(workspace=workspace, created_by=created_by, **data)
        ActivityLogService.log(
            workspace=workspace,
            actor=created_by,
            action="contract.created",
            entity_type="contract",
            entity_id=contract.id,
            metadata={"title": contract.title},
        )
        return contract

    @staticmethod
    def update_contract(*, contract, actor, **data):
        for key, value in data.items():
            setattr(contract, key, value)
        contract.save()
        ActivityLogService.log(
            workspace=contract.workspace,
            actor=actor,
            action="contract.updated",
            entity_type="contract",
            entity_id=contract.id,
            metadata={"title": contract.title},
        )
        return contract

    @staticmethod
    def renew_contract(*, contract, actor, end_date, renewal_date=None):
        contract.end_date = end_date
        contract.renewal_date = renewal_date
        contract.status = ContractStatus.ACTIVE
        contract.save()
        ActivityLogService.log(
            workspace=contract.workspace,
            actor=actor,
            action="contract.renewed",
            entity_type="contract",
            entity_id=contract.id,
            metadata={"title": contract.title, "end_date": str(end_date)},
        )
        return contract

    @staticmethod
    def terminate_contract(*, contract, actor):
        contract.status = ContractStatus.TERMINATED
        contract.save(update_fields=["status", "updated_at"])
        ActivityLogService.log(
            workspace=contract.workspace,
            actor=actor,
            action="contract.terminated",
            entity_type="contract",
            entity_id=contract.id,
            metadata={"title": contract.title},
        )
        return contract

    @staticmethod
    def mark_expiring_soon(*, contract):
        if contract.status == ContractStatus.TERMINATED:
            return contract
        old_status = contract.status
        contract.status = ContractStatus.EXPIRING_SOON
        contract.save(update_fields=["status", "updated_at"])
        if old_status != ContractStatus.EXPIRING_SOON:
            ActivityLogService.log(
                workspace=contract.workspace,
                actor=None,
                action="contract.updated",
                entity_type="contract",
                entity_id=contract.id,
                metadata={"status": ContractStatus.EXPIRING_SOON, "title": contract.title},
            )
            ContractService._notify_expiring(contract)
        return contract

    @staticmethod
    def _notify_expiring(contract):
        roles = [WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.LEGAL]
        members = WorkspaceMembership.objects.filter(
            workspace=contract.workspace,
            role__in=roles,
            is_active=True,
        ).select_related("user")
        for membership in members:
            NotificationService.create_notification(
                workspace=contract.workspace,
                recipient=membership.user,
                title="Contract expiring soon",
                message=f'Contract "{contract.title}" is expiring soon.',
                type=NotificationType.CONTRACT_EXPIRING,
            )
