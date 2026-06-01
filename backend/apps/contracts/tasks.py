from celery import shared_task

from apps.contracts.selectors import ContractSelector
from apps.contracts.services import ContractService


@shared_task(name="check_expiring_contracts")
def check_expiring_contracts():
    contracts = ContractSelector.contracts_to_check_expiring()
    count = 0
    for contract in contracts:
        ContractService.mark_expiring_soon(contract=contract)
        count += 1
    return count
