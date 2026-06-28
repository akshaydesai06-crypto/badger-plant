import { createActor } from "@/backend";
import type {
  BatteryModelId,
  ClaimStatus,
  CreateBatteryModelRequest,
  CreateOrderRequest,
  CreateShipmentRequest,
  EditOrderRequest,
  InventoryItemType,
  OrderId,
  ProductionCompleteRequest,
  Role,
  SetDisplayNameRequest,
  StageKey,
  UpdateOrderStatusRequest,
  WarrantyId,
  WarrantyStatus,
} from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ─── Auth / User ────────────────────────────────────────────────────────────

export function useUser() {
  const { actor, isFetching: actorFetching } = useActor(createActor);

  const query = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getUser();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
    displayName: query.data?.displayName ?? null,
  };
}

export function useUpdateRole() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (role: Role) => {
      if (!actor) throw new Error("Actor not available");
      return actor.setRole({ role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}

// ─── Orders ─────────────────────────────────────────────────────────────────

export function useOrders() {
  const { actor, isFetching: actorFetching } = useActor(createActor);

  return useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listOrders();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 30_000,
  });
}

export function useOrder(id: bigint) {
  const { actor, isFetching: actorFetching } = useActor(createActor);

  return useQuery({
    queryKey: ["order", id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getOrder(id);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateOrder() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (req: CreateOrderRequest) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createOrder(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (req: UpdateOrderStatusRequest) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateOrderStatus(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useUpdateOrder() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (req: EditOrderRequest) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateOrder(req);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({
        queryKey: ["order", variables.id.toString()],
      });
    },
  });
}

export function useCompleteProduction() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (req: ProductionCompleteRequest) => {
      if (!actor) throw new Error("Actor not available");
      return actor.completeProduction(req);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({
        queryKey: ["order", variables.id.toString()],
      });
    },
  });
}

// ─── Shipments ───────────────────────────────────────────────────────────────

export function useShipments() {
  const { actor, isFetching: actorFetching } = useActor(createActor);

  return useQuery({
    queryKey: ["shipments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listShipments();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateShipment() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (req: CreateShipmentRequest) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createShipment(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shipments"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

// ─── Users (admin) ───────────────────────────────────────────────────────────

export function useUsers() {
  const { actor, isFetching: actorFetching } = useActor(createActor);

  return useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listUsers();
    },
    enabled: !!actor && !actorFetching,
  });
}

// ─── Chat ───────────────────────────────────────────────────────────────────

export function useOrderChat(orderId: bigint) {
  const { actor, isFetching: actorFetching } = useActor(createActor);

  return useQuery({
    queryKey: ["orderChat", orderId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOrderChat(orderId);
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 10_000,
  });
}

export function useAddChatMessage() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      message,
    }: { orderId: bigint; message: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addChatMessage(orderId, message);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["orderChat", variables.orderId.toString()],
      });
    },
  });
}

// ─── Export / Import ──────────────────────────────────────────────────────────

export function useExportOrders() {
  const { actor } = useActor(createActor);

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.exportOrders();
    },
  });
}

export function useImportOrders() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (items: Array<CreateOrderRequest>) => {
      if (!actor) throw new Error("Actor not available");
      return actor.importOrders(items);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

// ─── Battery Models ──────────────────────────────────────────────────────────

export function useBatteryModels() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["batteryModels"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listBatteryModels();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useBatteryModel(id: BatteryModelId) {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["batteryModel", id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getBatteryModel(id);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateBatteryModel() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (req: CreateBatteryModelRequest) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createBatteryModel(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["batteryModels"] });
    },
  });
}

export function useUpdateBatteryModel() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      name,
      basePrice,
      gstRate,
    }: {
      id: BatteryModelId;
      name?: string;
      basePrice?: number;
      gstRate?: number;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateBatteryModel(
        id,
        name ?? null,
        basePrice ?? null,
        gstRate ?? null,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["batteryModels"] });
    },
  });
}

export function useDeleteBatteryModel() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: BatteryModelId) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteBatteryModel(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["batteryModels"] });
    },
  });
}

// ─── Battery Units / Serials ─────────────────────────────────────────────────

export function useBatteryUnitsByOrder(orderId: bigint) {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["batteryUnits", orderId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listBatteryUnitsByOrder(orderId);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateBatteryUnit() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      serialId,
      orderId,
      batteryModel,
    }: { serialId: string; orderId: bigint; batteryModel: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createBatteryUnit(serialId, orderId, batteryModel);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["batteryUnits", variables.orderId.toString()],
      });
    },
  });
}

export function useMarkStageComplete() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      serialId,
      stage,
      notes,
    }: { serialId: string; stage: StageKey; notes?: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.markStageComplete(serialId, stage, notes ?? null);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["stageLog", variables.serialId],
      });
    },
  });
}

export function useStageLog(serialId: string) {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["stageLog", serialId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getStageLog(serialId);
    },
    enabled: !!actor && !actorFetching && !!serialId,
  });
}

// ─── Inventory ───────────────────────────────────────────────────────────────

export function useInventoryBatches() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["inventoryBatches"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listInventoryBatches();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useLowStockBatches() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["lowStockBatches"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLowStockBatches();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 60_000,
  });
}

export function useCreateInventoryBatch() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      itemType: InventoryItemType;
      batchNumber: string;
      quantity: bigint;
      reorderLevel: bigint;
      supplierName: string;
      unitCost: number;
      purchaseDate: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createInventoryBatch(
        params.itemType,
        params.batchNumber,
        params.quantity,
        params.reorderLevel,
        params.supplierName,
        params.unitCost,
        params.purchaseDate,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventoryBatches"] });
      queryClient.invalidateQueries({ queryKey: ["lowStockBatches"] });
    },
  });
}

export function useAdjustInventory() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      batchId,
      delta,
      reason,
    }: { batchId: bigint; delta: bigint; reason: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.adjustInventory(batchId, delta, reason);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventoryBatches"] });
      queryClient.invalidateQueries({ queryKey: ["lowStockBatches"] });
    },
  });
}

export function useInventoryTransactions(batchId: bigint) {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["inventoryTransactions", batchId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getInventoryTransactions(batchId);
    },
    enabled: !!actor && !actorFetching,
  });
}

// ─── Suppliers ───────────────────────────────────────────────────────────────

export function useSuppliers() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["suppliers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listSuppliers();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateSupplier() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      contact,
      leadTimeDays,
    }: { name: string; contact: string; leadTimeDays: bigint }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createSupplier(name, contact, leadTimeDays);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
    },
  });
}

// ─── Warranty ────────────────────────────────────────────────────────────────

export function useWarranties() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["warranties"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listWarranties();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useWarrantyBySerial(serialId: string) {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["warrantyBySerial", serialId],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getWarrantyBySerial(serialId);
    },
    enabled: !!actor && !actorFetching && !!serialId,
  });
}

export function useWarranty(id: WarrantyId) {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["warranty", id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getWarranty(id);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useRegisterWarranty() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      serialId: string;
      batteryModel: string;
      purchaseDate: bigint;
      dealerName: string;
      warrantyMonths: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.registerWarranty(
        params.serialId,
        params.batteryModel,
        params.purchaseDate,
        params.dealerName,
        params.warrantyMonths,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["warranties"] });
    },
  });
}

export function useUpdateWarrantyStatus() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: { id: WarrantyId; status: WarrantyStatus }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateWarrantyStatus(id, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["warranties"] });
    },
  });
}

export function useFileClaim() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      warrantyId,
      issueDescription,
    }: { warrantyId: WarrantyId; issueDescription: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.fileClaim(warrantyId, issueDescription);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["claimsByWarranty", variables.warrantyId.toString()],
      });
      queryClient.invalidateQueries({ queryKey: ["allClaims"] });
    },
  });
}

export function useUpdateClaim() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      claimId,
      status,
      resolutionNotes,
    }: { claimId: bigint; status: ClaimStatus; resolutionNotes?: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateClaim(claimId, status, resolutionNotes ?? null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allClaims"] });
    },
  });
}

export function useClaimsByWarranty(warrantyId: WarrantyId) {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["claimsByWarranty", warrantyId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listClaimsByWarranty(warrantyId);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAllClaims() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["allClaims"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllClaims();
    },
    enabled: !!actor && !actorFetching,
  });
}

// ─── Search ─────────────────────────────────────────────────────────────────

export function useSearchOrders(
  query: string,
  status: string,
  startDate: string,
  endDate: string,
) {
  const { actor, isFetching: actorFetching } = useActor(createActor);

  return useQuery({
    queryKey: ["searchOrders", query, status, startDate, endDate],
    queryFn: async () => {
      if (!actor) return [];
      const s = status || null;
      const sd = startDate ? BigInt(startDate) : null;
      const ed = endDate ? BigInt(endDate) : null;
      return actor.searchOrders(query, s, sd, ed);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSearchInventory(
  query: string,
  status: string,
  startDate: string,
  endDate: string,
) {
  const { actor, isFetching: actorFetching } = useActor(createActor);

  return useQuery({
    queryKey: ["searchInventory", query, status, startDate, endDate],
    queryFn: async () => {
      if (!actor) return [];
      const s = status || null;
      const sd = startDate ? BigInt(startDate) : null;
      const ed = endDate ? BigInt(endDate) : null;
      return actor.searchInventoryBatches(query, s, sd, ed);
    },
    enabled: !!actor && !actorFetching,
  });
}

// ─── Production Efficiency Report ────────────────────────────────────────────

export function useProductionEfficiencyReport(
  startDate: string,
  endDate: string,
) {
  const { actor, isFetching: actorFetching } = useActor(createActor);

  return useQuery({
    queryKey: ["productionEfficiencyReport", startDate, endDate],
    queryFn: async () => {
      if (!actor) return { entries: [], totalUnits: 0n };
      return actor.getProductionEfficiencyReport({ startDate, endDate });
    },
    enabled: !!actor && !actorFetching,
  });
}

// ─── Low Stock Alerts ────────────────────────────────────────────────────────

export function useLowStockAlerts() {
  const { actor, isFetching: actorFetching } = useActor(createActor);

  return useQuery({
    queryKey: ["lowStockAlerts"],
    queryFn: async () => {
      if (!actor) return { alerts: [], phoneNumber: "" };
      const alerts = await actor.getLowStockAlerts();
      const phoneNumber = await actor.getLowStockAlertPhone();
      return { alerts, phoneNumber };
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 60_000,
  });
}

export function useSetLowStockAlertPhone() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (phone: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.setLowStockAlertPhone(phone);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lowStockAlerts"] });
    },
  });
}

// ─── Role Assignment ─────────────────────────────────────────────────────────

export function useAssignRole() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, role }: { userId: Principal; role: Role }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.assignRole(userId, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}

// ─── Admin ───────────────────────────────────────────────────────────────────

export function useGenerateInviteLink() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (role: Role) => {
      if (!actor) throw new Error("Actor not available");
      return actor.generateInviteLink(role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inviteLinks"] });
    },
  });
}

export function useListInviteLinks() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["inviteLinks"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listInviteLinks();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAdminStats() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["adminStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAdminStats();
    },
    enabled: !!actor && !actorFetching,
  });
}

// ─── Accountant ──────────────────────────────────────────────────────────────

export function useFinancialSummary() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["financialSummary"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getFinancialSummary();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 60_000,
  });
}

export function useMarkOrderPaid() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      orderId,
      advancePayment,
    }: { orderId: OrderId; advancePayment: number }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.markOrderPaid(orderId, advancePayment);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["ordersForAccountant"] });
      queryClient.invalidateQueries({ queryKey: ["financialSummary"] });
    },
  });
}

export function useOrdersForAccountant() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["ordersForAccountant"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listOrdersForAccountant();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 30_000,
  });
}

// ─── Display Name ─────────────────────────────────────────────────────────────

export function useSetDisplayName() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (req: SetDisplayNameRequest) => {
      if (!actor) throw new Error("Actor not available");
      return actor.setDisplayName(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}
