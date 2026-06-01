from celery import shared_task

from apps.invoices.selectors import InvoiceSelector
from apps.invoices.services import InvoiceService


@shared_task(name="check_overdue_invoices")
def check_overdue_invoices():
    invoices = InvoiceSelector.pending_past_due()
    count = 0
    for invoice in invoices:
        InvoiceService.mark_overdue(invoice=invoice)
        count += 1
    return count
