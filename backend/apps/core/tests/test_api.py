from datetime import timedelta

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status

from apps.activity.models import ActivityLog
from apps.contracts.models import Contract, ContractStatus
from apps.contracts.tasks import check_expiring_contracts
from apps.invoices.models import Invoice, InvoiceStatus
from apps.invoices.tasks import check_overdue_invoices
from apps.notifications.models import Notification
from apps.vendors.models import Vendor, VendorStatus
from apps.workspaces.models import WorkspaceRole
from conftest import auth_client

User = get_user_model()


@pytest.mark.django_db
def test_user_can_register(api_client):
    response = api_client.post(
        "/api/v1/auth/register/",
        {"email": "new@example.com", "password": "password123", "first_name": "New"},
        format="json",
    )
    assert response.status_code == status.HTTP_201_CREATED
    assert response.data["user"]["email"] == "new@example.com"
    assert "access" in response.data


@pytest.mark.django_db
def test_user_can_login(api_client, user):
    response = api_client.post(
        "/api/v1/auth/login/",
        {"email": user.email, "password": "password123"},
        format="json",
    )
    assert response.status_code == status.HTTP_200_OK
    assert "access" in response.data


@pytest.mark.django_db
def test_user_can_get_current_profile(api_client, user):
    client = auth_client(api_client, user)
    response = client.get("/api/v1/auth/me/")
    assert response.status_code == status.HTTP_200_OK
    assert response.data["email"] == user.email


@pytest.mark.django_db
def test_workspace_owner_can_add_member(api_client, owner, workspace):
    client = auth_client(api_client, owner, workspace)
    response = client.post(
        f"/api/v1/workspaces/{workspace.id}/members/",
        {"email": "member@example.com", "role": WorkspaceRole.VIEWER},
        format="json",
    )
    assert response.status_code == status.HTTP_201_CREATED


@pytest.mark.django_db
def test_workspace_member_can_access_workspace_vendor(api_client, admin_user, workspace):
    vendor = Vendor.objects.create(
        workspace=workspace, name="AWS", status=VendorStatus.ACTIVE, created_by=admin_user
    )
    client = auth_client(api_client, admin_user, workspace)
    response = client.get(f"/api/v1/vendors/{vendor.id}/")
    assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
def test_non_member_cannot_access_workspace_vendor(api_client, user, workspace, owner):
    vendor = Vendor.objects.create(
        workspace=workspace, name="AWS", status=VendorStatus.ACTIVE, created_by=owner
    )
    client = auth_client(api_client, user, workspace)
    response = client.get(f"/api/v1/vendors/{vendor.id}/")
    assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
def test_admin_can_create_vendor(api_client, admin_user, workspace):
    client = auth_client(api_client, admin_user, workspace)
    response = client.post(
        "/api/v1/vendors/",
        {
            "name": "Stripe",
            "status": VendorStatus.ACTIVE,
            "risk_level": "LOW",
            "category": "Software",
        },
        format="json",
    )
    assert response.status_code == status.HTTP_201_CREATED


@pytest.mark.django_db
def test_viewer_cannot_create_vendor(api_client, viewer_user, workspace):
    client = auth_client(api_client, viewer_user, workspace)
    response = client.post(
        "/api/v1/vendors/",
        {
            "name": "Stripe",
            "status": VendorStatus.ACTIVE,
            "risk_level": "LOW",
            "category": "Software",
        },
        format="json",
    )
    assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
def test_vendor_archive_creates_activity_log(api_client, admin_user, workspace):
    client = auth_client(api_client, admin_user, workspace)
    create = client.post(
        "/api/v1/vendors/",
        {
            "name": "Archive Me",
            "status": VendorStatus.ACTIVE,
            "risk_level": "LOW",
            "category": "Other",
        },
        format="json",
    )
    vendor_id = create.data["id"]
    client.post(f"/api/v1/vendors/{vendor_id}/archive/")
    assert ActivityLog.objects.filter(action="vendor.archived", entity_id=str(vendor_id)).exists()


@pytest.mark.django_db
def test_legal_can_create_contract(api_client, legal_user, workspace, owner):
    vendor = Vendor.objects.create(
        workspace=workspace, name="Legal Vendor", status=VendorStatus.ACTIVE, created_by=owner
    )
    client = auth_client(api_client, legal_user, workspace)
    today = timezone.now().date()
    response = client.post(
        "/api/v1/contracts/",
        {
            "vendor": vendor.id,
            "title": "Legal Contract",
            "contract_number": "LC-1",
            "status": ContractStatus.ACTIVE,
            "start_date": today,
            "end_date": today + timedelta(days=365),
        },
        format="json",
    )
    assert response.status_code == status.HTTP_201_CREATED


@pytest.mark.django_db
def test_viewer_cannot_create_contract(api_client, viewer_user, workspace, owner):
    vendor = Vendor.objects.create(
        workspace=workspace, name="Vendor", status=VendorStatus.ACTIVE, created_by=owner
    )
    client = auth_client(api_client, viewer_user, workspace)
    today = timezone.now().date()
    response = client.post(
        "/api/v1/contracts/",
        {
            "vendor": vendor.id,
            "title": "Blocked",
            "contract_number": "X-1",
            "status": ContractStatus.DRAFT,
            "start_date": today,
            "end_date": today + timedelta(days=30),
        },
        format="json",
    )
    assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
def test_contract_renew_creates_activity_log(api_client, legal_user, workspace, owner):
    vendor = Vendor.objects.create(
        workspace=workspace, name="V", status=VendorStatus.ACTIVE, created_by=owner
    )
    today = timezone.now().date()
    contract = Contract.objects.create(
        workspace=workspace,
        vendor=vendor,
        title="Renewable",
        contract_number="R-1",
        status=ContractStatus.ACTIVE,
        start_date=today,
        end_date=today + timedelta(days=30),
        created_by=owner,
    )
    client = auth_client(api_client, legal_user, workspace)
    client.post(
        f"/api/v1/contracts/{contract.id}/renew/",
        {
            "end_date": str(today + timedelta(days=395)),
            "renewal_date": str(today + timedelta(days=365)),
        },
        format="json",
    )
    assert ActivityLog.objects.filter(
        action="contract.renewed", entity_id=str(contract.id)
    ).exists()


@pytest.mark.django_db
def test_contract_terminate_creates_activity_log(api_client, legal_user, workspace, owner):
    vendor = Vendor.objects.create(
        workspace=workspace, name="V2", status=VendorStatus.ACTIVE, created_by=owner
    )
    today = timezone.now().date()
    contract = Contract.objects.create(
        workspace=workspace,
        vendor=vendor,
        title="Terminable",
        contract_number="T-1",
        status=ContractStatus.ACTIVE,
        start_date=today,
        end_date=today + timedelta(days=30),
        created_by=owner,
    )
    client = auth_client(api_client, legal_user, workspace)
    client.post(f"/api/v1/contracts/{contract.id}/terminate/")
    assert ActivityLog.objects.filter(
        action="contract.terminated", entity_id=str(contract.id)
    ).exists()


@pytest.mark.django_db
def test_contract_expiring_task_creates_notification(api_client, owner, workspace):
    vendor = Vendor.objects.create(
        workspace=workspace, name="Exp", status=VendorStatus.ACTIVE, created_by=owner
    )
    today = timezone.now().date()
    Contract.objects.create(
        workspace=workspace,
        vendor=vendor,
        title="Expiring",
        contract_number="E-1",
        status=ContractStatus.ACTIVE,
        start_date=today - timedelta(days=300),
        end_date=today + timedelta(days=10),
        renewal_date=today + timedelta(days=5),
        created_by=owner,
    )
    check_expiring_contracts()
    assert Notification.objects.filter(type="CONTRACT_EXPIRING").exists()


@pytest.mark.django_db
def test_finance_can_create_invoice(api_client, finance_user, workspace, owner):
    vendor = Vendor.objects.create(
        workspace=workspace, name="Inv Vendor", status=VendorStatus.ACTIVE, created_by=owner
    )
    client = auth_client(api_client, finance_user, workspace)
    today = timezone.now().date()
    response = client.post(
        "/api/v1/invoices/",
        {
            "vendor": vendor.id,
            "invoice_number": "INV-100",
            "amount": "1000.00",
            "currency": "USD",
            "issue_date": str(today),
            "due_date": str(today + timedelta(days=30)),
            "status": InvoiceStatus.PENDING,
        },
        format="json",
    )
    assert response.status_code == status.HTTP_201_CREATED


@pytest.mark.django_db
def test_finance_can_mark_invoice_paid(api_client, finance_user, workspace, owner):
    vendor = Vendor.objects.create(
        workspace=workspace, name="Pay Vendor", status=VendorStatus.ACTIVE, created_by=owner
    )
    today = timezone.now().date()
    invoice = Invoice.objects.create(
        workspace=workspace,
        vendor=vendor,
        invoice_number="INV-200",
        amount=500,
        issue_date=today,
        due_date=today + timedelta(days=30),
        status=InvoiceStatus.PENDING,
        created_by=owner,
    )
    client = auth_client(api_client, finance_user, workspace)
    response = client.post(f"/api/v1/invoices/{invoice.id}/mark-paid/")
    assert response.status_code == status.HTTP_200_OK
    assert response.data["status"] == InvoiceStatus.PAID


@pytest.mark.django_db
def test_viewer_cannot_mark_invoice_paid(api_client, viewer_user, workspace, owner):
    vendor = Vendor.objects.create(
        workspace=workspace, name="V", status=VendorStatus.ACTIVE, created_by=owner
    )
    today = timezone.now().date()
    invoice = Invoice.objects.create(
        workspace=workspace,
        vendor=vendor,
        invoice_number="INV-300",
        amount=100,
        issue_date=today,
        due_date=today + timedelta(days=30),
        status=InvoiceStatus.PENDING,
        created_by=owner,
    )
    client = auth_client(api_client, viewer_user, workspace)
    response = client.post(f"/api/v1/invoices/{invoice.id}/mark-paid/")
    assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
def test_invoice_overdue_task_updates_status(owner, workspace):
    vendor = Vendor.objects.create(
        workspace=workspace, name="Overdue V", status=VendorStatus.ACTIVE, created_by=owner
    )
    today = timezone.now().date()
    invoice = Invoice.objects.create(
        workspace=workspace,
        vendor=vendor,
        invoice_number="INV-OVER",
        amount=200,
        issue_date=today - timedelta(days=60),
        due_date=today - timedelta(days=5),
        status=InvoiceStatus.PENDING,
        created_by=owner,
    )
    check_overdue_invoices()
    invoice.refresh_from_db()
    assert invoice.status == InvoiceStatus.OVERDUE


@pytest.mark.django_db
def test_document_upload_creates_activity_log(api_client, admin_user, workspace, owner):
    vendor = Vendor.objects.create(
        workspace=workspace, name="Doc Vendor", status=VendorStatus.ACTIVE, created_by=owner
    )
    client = auth_client(api_client, admin_user, workspace)
    response = client.post(
        "/api/v1/documents/",
        {"vendor": vendor.id, "title": "Agreement PDF"},
        format="json",
    )
    assert response.status_code == status.HTTP_201_CREATED
    assert ActivityLog.objects.filter(action="document.uploaded").exists()


@pytest.mark.django_db
def test_document_requires_workspace_access(api_client, user, workspace, owner):
    vendor = Vendor.objects.create(
        workspace=workspace, name="Sec Vendor", status=VendorStatus.ACTIVE, created_by=owner
    )
    client = auth_client(api_client, user, workspace)
    response = client.post(
        "/api/v1/documents/",
        {"vendor": vendor.id, "title": "Secret"},
        format="json",
    )
    assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
def test_dashboard_summary_returns_workspace_data(api_client, admin_user, workspace, owner):
    Vendor.objects.create(
        workspace=workspace, name="Dash Vendor", status=VendorStatus.ACTIVE, created_by=owner
    )
    client = auth_client(api_client, admin_user, workspace)
    response = client.get("/api/v1/dashboard/summary/")
    assert response.status_code == status.HTTP_200_OK
    assert response.data["total_vendors"] >= 1
