from datetime import timedelta

from django.db.models import Q
from django.utils import timezone

from apps.contracts.models import Contract, ContractStatus


class ContractSelector:
    @staticmethod
    def list_for_workspace(workspace):
        return Contract.objects.filter(workspace=workspace).select_related("vendor")

    @staticmethod
    def get_by_id(*, workspace, contract_id):
        return Contract.objects.filter(workspace=workspace, pk=contract_id).first()

    @staticmethod
    def expiring_for_workspace(*, workspace, days=30):
        threshold = timezone.now().date() + timedelta(days=days)
        return Contract.objects.filter(
            workspace=workspace,
            status__in=[ContractStatus.ACTIVE, ContractStatus.EXPIRING_SOON],
        ).filter(Q(end_date__lte=threshold) | Q(renewal_date__lte=threshold))

    @staticmethod
    def contracts_to_check_expiring():
        threshold = timezone.now().date() + timedelta(days=30)
        return Contract.objects.filter(
            status__in=[ContractStatus.ACTIVE, ContractStatus.DRAFT],
        ).filter(Q(end_date__lte=threshold) | Q(renewal_date__lte=threshold))
