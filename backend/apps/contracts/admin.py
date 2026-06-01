from django.contrib import admin

from apps.contracts.models import Contract


@admin.register(Contract)
class ContractAdmin(admin.ModelAdmin):
    list_display = ("title", "contract_number", "vendor", "status", "end_date")
    list_filter = ("status",)
