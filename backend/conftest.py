import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.workspaces.models import WorkspaceMembership, WorkspaceRole
from apps.workspaces.services import WorkspaceService

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def user(db):
    return User.objects.create_user(
        email="test@example.com",
        password="password123",
        first_name="Test",
        last_name="User",
    )


@pytest.fixture
def owner(db):
    return User.objects.create_user(email="owner@test.com", password="password123")


@pytest.fixture
def admin_user(db):
    return User.objects.create_user(email="admin@test.com", password="password123")


@pytest.fixture
def finance_user(db):
    return User.objects.create_user(email="finance@test.com", password="password123")


@pytest.fixture
def legal_user(db):
    return User.objects.create_user(email="legal@test.com", password="password123")


@pytest.fixture
def viewer_user(db):
    return User.objects.create_user(email="viewer@test.com", password="password123")


@pytest.fixture
def workspace(owner, admin_user, finance_user, legal_user, viewer_user):
    ws = WorkspaceService.create_workspace(name="Test Workspace", created_by=owner)
    WorkspaceMembership.objects.update_or_create(
        workspace=ws, user=admin_user, defaults={"role": WorkspaceRole.ADMIN, "is_active": True}
    )
    WorkspaceMembership.objects.update_or_create(
        workspace=ws, user=finance_user, defaults={"role": WorkspaceRole.FINANCE, "is_active": True}
    )
    WorkspaceMembership.objects.update_or_create(
        workspace=ws, user=legal_user, defaults={"role": WorkspaceRole.LEGAL, "is_active": True}
    )
    WorkspaceMembership.objects.update_or_create(
        workspace=ws, user=viewer_user, defaults={"role": WorkspaceRole.VIEWER, "is_active": True}
    )
    return ws


def auth_client(api_client, user, workspace=None):
    refresh = RefreshToken.for_user(user)
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")
    if workspace:
        api_client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}",
            HTTP_X_WORKSPACE_ID=str(workspace.id),
        )
    return api_client
