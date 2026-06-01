from rest_framework import status
from rest_framework.exceptions import APIException


class WorkspaceRequiredError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "X-Workspace-ID header is required."
    default_code = "workspace_required"


class WorkspaceAccessDeniedError(APIException):
    status_code = status.HTTP_403_FORBIDDEN
    default_detail = "You do not have access to this workspace."
    default_code = "workspace_access_denied"
