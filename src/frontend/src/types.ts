import type { Principal } from "@icp-sdk/core/principal";

// Re-export backend enums and types
export {
  ClaimStatus,
  DispatchStatus,
  InventoryItemType,
  OrderStatus,
  Role,
  StageKey,
  WarrantyStatus,
} from "@/backend";
export type {
  BatteryModel,
  BatteryModelId,
  BatteryUnit,
  ChatMessage,
  CreateBatteryModelRequest,
  CreateOrderRequest,
  CreateShipmentRequest,
  EditOrderRequest,
  InventoryBatch,
  InventoryTransaction,
  InviteLinkEntry,
  Order,
  OrderId,
  OrderVersionEntry,
  OrderWithShipment,
  ProductionCompleteRequest,
  SerialId,
  SetDisplayNameRequest,
  SetRoleRequest,
  Shipment,
  StageEntry,
  Supplier,
  SupplierId,
  Timestamp,
  UpdateOrderStatusRequest,
  UserId,
  UserProfile,
  WarrantyClaim,
  WarrantyId,
  WarrantyRecord,
} from "@/backend";

// Convenience aliases
export type { Principal };

// UI-specific types
export interface OrderCardData {
  id: string;
  customer: string;
  batteryType: string;
  quantity: number;
  status: import("@/backend").OrderStatus;
  dueDate: string;
}

export interface NavItem {
  label: string;
  href: string;
  icon: string;
}

// Financial summary (from backend inline return type)
export interface FinancialSummary {
  ordersByStatus: {
    shipped: bigint;
    pending: bigint;
    completed: bigint;
    inProduction: bigint;
  };
  totalOrders: bigint;
  totalAdvanceReceived: number;
  totalBalanceDue: number;
  totalRevenue: number;
  totalGstCollected: number;
}

// Admin stats (from backend inline return type)
export interface AdminStats {
  byRole: {
    accountant: bigint;
    admin: bigint;
    dispatch: bigint;
    production: bigint;
    sales: bigint;
  };
  totalUsers: bigint;
}

// Invite link with code (from backend listInviteLinks inline return type)
export interface InviteLink {
  code: string;
  createdAt: import("@/backend").Timestamp;
  createdBy: Principal;
  role: import("@/backend").Role;
}
