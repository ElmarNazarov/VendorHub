from django.contrib import admin

from apps.vendors.models import Vendor


@admin.register(Vendor)
class VendorAdmin(admin.ModelAdmin):
    list_display = ("name", "workspace", "status", "risk_level", "category")
    list_filter = ("status", "risk_level", "category")
    search_fields = ("name", "legal_name", "email")
