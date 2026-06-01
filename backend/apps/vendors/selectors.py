from apps.vendors.models import Vendor


class VendorSelector:
    @staticmethod
    def list_for_workspace(workspace):
        return Vendor.objects.filter(workspace=workspace)

    @staticmethod
    def get_by_id(*, workspace, vendor_id):
        return Vendor.objects.filter(workspace=workspace, pk=vendor_id).first()
