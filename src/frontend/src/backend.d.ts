import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UpdateOrderStatusRequest {
    id: OrderId;
    status: OrderStatus;
}
export interface EditOrderRequest {
    id: OrderId;
    customerName?: string;
    deliveryDate?: Timestamp;
    batteryType?: string;
    quantity?: bigint;
}
export type Timestamp = bigint;
export interface WarrantyClaim {
    id: bigint;
    status: ClaimStatus;
    issueDescription: string;
    resolutionNotes?: string;
    warrantyId: WarrantyId;
    dateFiled: bigint;
}
export interface CreateShipmentRequest {
    trackingNumber: string;
    orderId: OrderId;
    carrier: string;
}
export interface StageEntry {
    completedAt?: bigint;
    completedBy?: Principal;
    stage: StageKey;
    notes?: string;
}
export interface Shipment {
    id: ShipmentId;
    trackingNumber: string;
    dispatchStatus?: DispatchStatus;
    dispatchedBy: UserId;
    orderId: OrderId;
    carrier: string;
    shippedDate: Timestamp;
}
export interface ProductionEfficiencyEntry {
    date: string;
    unitsCompleted: bigint;
}
export type WarrantyId = bigint;
export interface OrderWithShipment {
    order: Order;
    shipment?: Shipment;
}
export interface InventoryTransaction {
    id: bigint;
    performedAt: bigint;
    performedBy: Principal;
    batchId: bigint;
    delta: bigint;
    reason: string;
}
export interface ProductionCompleteRequest {
    id: OrderId;
    hours: bigint;
    notes: string;
}
export interface SetDisplayNameRequest {
    displayName: string;
}
export type SupplierId = bigint;
export interface ChatMessage {
    id: bigint;
    content: string;
    createdAt: Timestamp;
    author: UserId;
    orderId: OrderId;
}
export interface BatteryModel {
    id: BatteryModelId;
    name: string;
    createdAt: bigint;
    updatedAt: bigint;
    gstRate: number;
    basePrice: number;
}
export interface ProductionEfficiencyRequest {
    endDate: string;
    startDate: string;
}
export interface ProductionEfficiencyResponse {
    entries: Array<ProductionEfficiencyEntry>;
    totalUnits: bigint;
}
export type SerialId = string;
export interface InviteLinkEntry {
    createdAt: Timestamp;
    createdBy: Principal;
    role: Role;
}
export interface InventoryBatch {
    id: bigint;
    purchaseDate: bigint;
    supplierName: string;
    batchNumber: string;
    itemType: InventoryItemType;
    quantity: bigint;
    reorderLevel: bigint;
    unitCost: number;
}
export interface SetRoleRequest {
    role: Role;
}
export interface OrderVersionEntry {
    changedAt: Timestamp;
    changedBy: UserId;
    version: string;
    changes: string;
}
export type ShipmentId = bigint;
export interface Order {
    id: OrderId;
    customerName: string;
    status: OrderStatus;
    changeLog: Array<OrderVersionEntry>;
    dispatchStatus?: DispatchStatus;
    createdAt: Timestamp;
    createdBy: UserId;
    productionNotes?: string;
    gstPercent: number;
    deliveryDate: Timestamp;
    version: string;
    updatedAt: Timestamp;
    batteryType: string;
    totalAmount: number;
    advancePayment: number;
    balanceDue: number;
    quantity: bigint;
    batteryModelId: bigint;
    unitPrice: number;
    productionHours?: bigint;
}
export interface WarrantyRecord {
    id: WarrantyId;
    status: WarrantyStatus;
    purchaseDate: bigint;
    serialId: string;
    warrantyMonths: bigint;
    dealerName: string;
    batteryModel: string;
    registeredAt: bigint;
}
export type UserId = Principal;
export interface CreateBatteryModelRequest {
    name: string;
    gstRate: number;
    basePrice: number;
}
export interface BatteryUnit {
    stages: Array<StageEntry>;
    createdAt: bigint;
    createdBy: Principal;
    serialId: SerialId;
    orderId: bigint;
    batteryModel: string;
}
export type BatteryModelId = bigint;
export interface LowStockAlert {
    alertTime: Timestamp;
    threshold: bigint;
    currentQuantity: bigint;
    message: string;
    itemName: string;
}
export interface CreateOrderRequest {
    customerName: string;
    gstPercent: number;
    deliveryDate: Timestamp;
    batteryType: string;
    advancePayment: number;
    quantity: bigint;
    batteryModelId: bigint;
    unitPrice: number;
}
export interface Supplier {
    id: SupplierId;
    contact: string;
    name: string;
    leadTimeDays: bigint;
}
export type OrderId = bigint;
export interface UserProfile {
    principal: UserId;
    displayName: string;
    role: Role;
    updatedAt: Timestamp;
}
export enum ClaimStatus {
    resolved = "resolved",
    open = "open",
    rejected = "rejected",
    inProgress = "inProgress"
}
export enum DispatchStatus {
    dispatched = "dispatched",
    delivered = "delivered",
    packed = "packed",
    ready = "ready"
}
export enum InventoryItemType {
    bms = "bms",
    nickelStrips = "nickelStrips",
    cells = "cells",
    casings = "casings",
    wireStock = "wireStock",
    chargers = "chargers",
    connectors = "connectors"
}
export enum OrderStatus {
    shipped = "shipped",
    pending = "pending",
    completed = "completed",
    inProduction = "inProduction"
}
export enum Role {
    accountant = "accountant",
    admin = "admin",
    dispatch = "dispatch",
    production = "production",
    sales = "sales"
}
export enum StageKey {
    cellIssue = "cellIssue",
    packing = "packing",
    spotWelding = "spotWelding",
    bmsFitting = "bmsFitting",
    testing = "testing",
    assembly = "assembly",
    qcApproval = "qcApproval"
}
export enum WarrantyStatus {
    resolved = "resolved",
    active = "active",
    expired = "expired",
    claimed = "claimed"
}
export interface backendInterface {
    addChatMessage(orderId: OrderId, content: string): Promise<ChatMessage>;
    adjustInventory(batchId: bigint, delta: bigint, reason: string): Promise<InventoryBatch | null>;
    assignRole(targetPrincipal: Principal, role: Role): Promise<UserProfile>;
    completeProduction(req: ProductionCompleteRequest): Promise<Order>;
    createBatteryModel(req: CreateBatteryModelRequest): Promise<BatteryModel>;
    createBatteryUnit(serialId: string, orderId: bigint, batteryModel: string): Promise<BatteryUnit | null>;
    createInventoryBatch(itemType: InventoryItemType, batchNumber: string, quantity: bigint, reorderLevel: bigint, supplierName: string, unitCost: number, purchaseDate: bigint): Promise<InventoryBatch>;
    createOrder(req: CreateOrderRequest): Promise<Order>;
    createShipment(req: CreateShipmentRequest): Promise<Shipment>;
    createSupplier(name: string, contact: string, leadTimeDays: bigint): Promise<Supplier>;
    deleteBatteryModel(id: BatteryModelId): Promise<boolean>;
    exportOrders(): Promise<Array<Order>>;
    fileClaim(warrantyId: WarrantyId, issueDescription: string): Promise<WarrantyClaim>;
    generateInviteLink(role: Role): Promise<string>;
    getAdminStats(): Promise<{
        byRole: {
            accountant: bigint;
            admin: bigint;
            dispatch: bigint;
            production: bigint;
            sales: bigint;
        };
        totalUsers: bigint;
    }>;
    getBatteryModel(id: BatteryModelId): Promise<BatteryModel | null>;
    getBatteryUnit(serialId: string): Promise<BatteryUnit | null>;
    getFinancialSummary(): Promise<{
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
    }>;
    getInventoryTransactions(batchId: bigint): Promise<Array<InventoryTransaction>>;
    getLowStockAlertPhone(): Promise<string>;
    getLowStockAlerts(): Promise<Array<LowStockAlert>>;
    getLowStockBatches(): Promise<Array<InventoryBatch>>;
    getOrder(id: OrderId): Promise<OrderWithShipment | null>;
    getOrderChat(orderId: OrderId): Promise<Array<ChatMessage>>;
    getProductionEfficiencyReport(request: ProductionEfficiencyRequest): Promise<ProductionEfficiencyResponse>;
    getStageLog(serialId: string): Promise<Array<StageEntry>>;
    getUser(): Promise<UserProfile | null>;
    getWarranty(id: WarrantyId): Promise<WarrantyRecord | null>;
    getWarrantyBySerial(serialId: string): Promise<WarrantyRecord | null>;
    importOrders(items: Array<CreateOrderRequest>): Promise<Array<Order>>;
    listAllClaims(): Promise<Array<WarrantyClaim>>;
    listBatteryModels(): Promise<Array<BatteryModel>>;
    listBatteryUnitsByOrder(orderId: bigint): Promise<Array<BatteryUnit>>;
    listClaimsByWarranty(warrantyId: WarrantyId): Promise<Array<WarrantyClaim>>;
    listInventoryBatches(): Promise<Array<InventoryBatch>>;
    listInviteLinks(): Promise<Array<{
        code: string;
        createdAt: Timestamp;
        createdBy: Principal;
        role: Role;
    }>>;
    listOrders(): Promise<Array<Order>>;
    listOrdersForAccountant(): Promise<Array<Order>>;
    listShipments(): Promise<Array<Shipment>>;
    listSuppliers(): Promise<Array<Supplier>>;
    listUsers(): Promise<Array<UserProfile>>;
    listWarranties(): Promise<Array<WarrantyRecord>>;
    markOrderPaid(orderId: OrderId, advancePayment: number): Promise<Order | null>;
    markStageComplete(serialId: string, stage: StageKey, notes: string | null): Promise<BatteryUnit | null>;
    registerWarranty(serialId: string, batteryModel: string, purchaseDate: bigint, dealerName: string, warrantyMonths: bigint): Promise<WarrantyRecord>;
    searchInventoryBatches(searchTerm: string, status: string | null, startDate: bigint | null, endDate: bigint | null): Promise<Array<InventoryBatch>>;
    searchOrders(searchQuery: string, status: string | null, startDate: bigint | null, endDate: bigint | null): Promise<Array<Order>>;
    setDisplayName(req: SetDisplayNameRequest): Promise<UserProfile>;
    setLowStockAlertPhone(phone: string): Promise<void>;
    setRole(req: SetRoleRequest): Promise<UserProfile>;
    updateBatteryModel(id: BatteryModelId, name: string | null, basePrice: number | null, gstRate: number | null): Promise<BatteryModel | null>;
    updateClaim(claimId: bigint, status: ClaimStatus, resolutionNotes: string | null): Promise<WarrantyClaim | null>;
    updateOrder(req: EditOrderRequest): Promise<Order>;
    updateOrderStatus(req: UpdateOrderStatusRequest): Promise<Order>;
    updateWarrantyStatus(id: WarrantyId, status: WarrantyStatus): Promise<WarrantyRecord | null>;
}
