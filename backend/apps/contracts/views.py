from rest_framework import status
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.contracts.filters import ContractFilter
from apps.contracts.models import Contract
from apps.contracts.selectors import ContractSelector
from apps.contracts.serializers import ContractRenewSerializer, ContractSerializer
from apps.contracts.services import ContractService
from apps.core.permissions import HasWorkspacePermission, IsAuthenticated
from apps.core.views_base import WorkspaceAPIView
from apps.core.viewsets import WorkspaceScopedViewSet
from apps.workspaces.permissions import IsWorkspaceMember


class ContractViewSet(WorkspaceScopedViewSet):
    queryset = Contract.objects.all()
    serializer_class = ContractSerializer
    filterset_class = ContractFilter
    search_fields = ["title", "contract_number"]
    ordering_fields = ["renewal_date", "end_date", "created_at"]
    ordering = ["-created_at"]

    def get_required_permission(self):
        if self.action in ("list", "retrieve"):
            return "view_contracts"
        return "manage_contracts"

    @property
    def required_permission(self):
        return self.get_required_permission()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        contract = ContractService.create_contract(
            workspace=request.workspace,
            created_by=request.user,
            **serializer.validated_data,
        )
        return Response(ContractSerializer(contract).data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        contract = self.get_object()
        serializer = self.get_serializer(
            contract, data=request.data, partial=kwargs.get("partial", False)
        )
        serializer.is_valid(raise_exception=True)
        contract = ContractService.update_contract(
            contract=contract,
            actor=request.user,
            **serializer.validated_data,
        )
        return Response(ContractSerializer(contract).data)

    @action(detail=True, methods=["post"])
    def renew(self, request, pk=None):
        contract = self.get_object()
        serializer = ContractRenewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        contract = ContractService.renew_contract(
            contract=contract,
            actor=request.user,
            **serializer.validated_data,
        )
        return Response(ContractSerializer(contract).data)

    @action(detail=True, methods=["post"])
    def terminate(self, request, pk=None):
        contract = self.get_object()
        contract = ContractService.terminate_contract(contract=contract, actor=request.user)
        return Response(ContractSerializer(contract).data)


class ExpiringContractsView(WorkspaceAPIView):
    permission_classes = [IsAuthenticated, IsWorkspaceMember, HasWorkspacePermission]
    required_permission = "view_contracts"

    def get(self, request):
        contracts = ContractSelector.expiring_for_workspace(workspace=request.workspace)
        return Response(ContractSerializer(contracts, many=True).data)
