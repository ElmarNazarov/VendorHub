from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.accounts.models import User
from apps.activity.services import ActivityLogService
from apps.contracts.models import Contract, ContractStatus
from apps.documents.models import Document
from apps.invoices.models import Invoice, InvoiceStatus
from apps.notifications.models import NotificationType
from apps.notifications.services import NotificationService
from apps.vendors.models import Vendor, VendorCategory, VendorRiskLevel, VendorStatus
from apps.workspaces.models import Workspace, WorkspaceMembership, WorkspaceRole
from apps.workspaces.services import WorkspaceService

DEMO_USERS = [
    ("owner@vendorhub.local", WorkspaceRole.OWNER),
    ("admin@vendorhub.local", WorkspaceRole.ADMIN),
    ("finance@vendorhub.local", WorkspaceRole.FINANCE),
    ("legal@vendorhub.local", WorkspaceRole.LEGAL),
    ("viewer@vendorhub.local", WorkspaceRole.VIEWER),
]

VENDOR_NAMES = [
    ("AWS", VendorCategory.CLOUD_PROVIDER, VendorRiskLevel.MEDIUM),
    ("GitHub", VendorCategory.SOFTWARE, VendorRiskLevel.LOW),
    ("Figma", VendorCategory.SOFTWARE, VendorRiskLevel.LOW),
    ("Stripe", VendorCategory.SOFTWARE, VendorRiskLevel.MEDIUM),
    ("Notion", VendorCategory.SOFTWARE, VendorRiskLevel.LOW),
    ("Slack", VendorCategory.SOFTWARE, VendorRiskLevel.LOW),
    ("Cloudflare", VendorCategory.CLOUD_PROVIDER, VendorRiskLevel.LOW),
    ("DigitalOcean", VendorCategory.CLOUD_PROVIDER, VendorRiskLevel.MEDIUM),
    ("LegalWorks LLC", VendorCategory.LEGAL, VendorRiskLevel.HIGH),
    ("Bright Accounting", VendorCategory.ACCOUNTING, VendorRiskLevel.LOW),
    ("DataSecure Consulting", VendorCategory.CONSULTING, VendorRiskLevel.HIGH),
    ("DesignPro Studio", VendorCategory.MARKETING, VendorRiskLevel.MEDIUM),
]


class Command(BaseCommand):
    help = "Seed demo workspace, users, vendors, contracts, invoices, and related data."

    def handle(self, *args, **options):
        owner = self._get_or_create_user("owner@vendorhub.local")
        workspace = Workspace.objects.filter(slug="demo-workspace").first()
        if not workspace:
            workspace = WorkspaceService.create_workspace(name="Demo Workspace", created_by=owner)
            workspace.slug = "demo-workspace"
            workspace.save(update_fields=["slug"])

        for email, role in DEMO_USERS:
            user = self._get_or_create_user(email)
            WorkspaceMembership.objects.update_or_create(
                workspace=workspace,
                user=user,
                defaults={"role": role, "is_active": True},
            )

        if Vendor.objects.filter(workspace=workspace).exists():
            self.stdout.write(self.style.WARNING("Demo data already exists. Skipping."))
            return

        vendors = []
        for i, (name, category, risk) in enumerate(VENDOR_NAMES):
            vendors.append(
                Vendor.objects.create(
                    workspace=workspace,
                    name=name,
                    legal_name=f"{name} Inc.",
                    website=f"https://{name.lower().replace(' ', '')}.example.com",
                    email=f"contact@{name.lower().replace(' ', '')}.example.com",
                    status=VendorStatus.ACTIVE,
                    risk_level=risk,
                    category=category,
                    created_by=owner,
                )
            )
            if i < 8:
                for _ in range(1):
                    pass
        while len(vendors) < 20:
            idx = len(vendors) + 1
            vendors.append(
                Vendor.objects.create(
                    workspace=workspace,
                    name=f"Vendor {idx}",
                    status=VendorStatus.ACTIVE,
                    risk_level=VendorRiskLevel.LOW,
                    category=VendorCategory.OTHER,
                    created_by=owner,
                )
            )

        today = timezone.now().date()
        contracts = []
        for i in range(25):
            vendor = vendors[i % len(vendors)]
            status = ContractStatus.ACTIVE if i % 3 else ContractStatus.EXPIRING_SOON
            contracts.append(
                Contract.objects.create(
                    workspace=workspace,
                    vendor=vendor,
                    title=f"Service Agreement {i + 1}",
                    contract_number=f"CTR-{1000 + i}",
                    status=status,
                    start_date=today.replace(year=today.year - 1),
                    end_date=today.replace(month=((today.month + i) % 12) + 1, day=28),
                    renewal_date=today.replace(month=((today.month + i) % 12) + 1, day=15),
                    value=1000 * (i + 1),
                    currency="USD",
                    created_by=owner,
                )
            )

        invoices = []
        for i in range(40):
            vendor = vendors[i % len(vendors)]
            contract = contracts[i % len(contracts)] if i % 2 == 0 else None
            status = [InvoiceStatus.PENDING, InvoiceStatus.PAID, InvoiceStatus.OVERDUE][i % 3]
            invoices.append(
                Invoice.objects.create(
                    workspace=workspace,
                    vendor=vendor,
                    contract=contract,
                    invoice_number=f"INV-{2000 + i}",
                    amount=500 + i * 25,
                    currency="USD",
                    issue_date=today,
                    due_date=today.replace(day=min(28, (i % 28) + 1)),
                    paid_date=today if status == InvoiceStatus.PAID else None,
                    status=status,
                    created_by=owner,
                )
            )

        for i in range(20):
            Document.objects.create(
                workspace=workspace,
                vendor=vendors[i % len(vendors)],
                contract=contracts[i % len(contracts)] if i % 2 == 0 else None,
                invoice=invoices[i % len(invoices)] if i % 3 == 0 else None,
                uploaded_by=owner,
                title=f"Document {i + 1}",
                file_type="application/pdf",
                size=1024 * (i + 1),
            )

        for user, role in [(self._get_or_create_user(e), r) for e, r in DEMO_USERS]:
            NotificationService.create_notification(
                workspace=workspace,
                recipient=user,
                title="Welcome to VendorHub",
                message="Demo workspace is ready.",
                type=NotificationType.SYSTEM,
            )

        ActivityLogService.log(
            workspace=workspace,
            actor=owner,
            action="member.added",
            entity_type="workspace",
            entity_id=workspace.id,
            metadata={"seed": True},
        )

        self.stdout.write(self.style.SUCCESS("Demo data seeded successfully."))

    def _get_or_create_user(self, email: str):
        user, created = User.objects.get_or_create(
            email=email,
            defaults={"first_name": email.split("@")[0].title()},
        )
        if created:
            user.set_password("password123")
            user.save()
        return user
