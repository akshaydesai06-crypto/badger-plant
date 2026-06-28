import type { backendInterface } from "../backend";
import { OrderStatus, Role } from "../backend";
import { Principal } from "@icp-sdk/core/principal";

const samplePrincipal = Principal.fromText("aaaaa-aa");
const now = BigInt(Date.now()) * BigInt(1_000_000);

const sampleOrders = [
  {
    id: BigInt(1),
    status: OrderStatus.pending,
    createdAt: now - BigInt(7_200_000_000_000),
    createdBy: samplePrincipal,
    deliveryDate: now + BigInt(86_400_000_000_000) * BigInt(3),
    updatedAt: now - BigInt(3_600_000_000_000),
    batteryType: "Li-Ion 100Ah",
    quantity: BigInt(50),
  },
  {
    id: BigInt(2),
    status: OrderStatus.inProduction,
    createdAt: now - BigInt(172_800_000_000_000),
    createdBy: samplePrincipal,
    deliveryDate: now + BigInt(86_400_000_000_000) * BigInt(5),
    updatedAt: now - BigInt(3_600_000_000_000),
    batteryType: "LiFePO4 200Ah",
    quantity: BigInt(120),
  },
  {
    id: BigInt(3),
    status: OrderStatus.completed,
    createdAt: now - BigInt(432_000_000_000_000),
    createdBy: samplePrincipal,
    deliveryDate: now - BigInt(86_400_000_000_000),
    updatedAt: now - BigInt(86_400_000_000_000),
    batteryType: "AGM 75Ah",
    quantity: BigInt(30),
  },
  {
    id: BigInt(4),
    status: OrderStatus.shipped,
    createdAt: now - BigInt(604_800_000_000_000),
    createdBy: samplePrincipal,
    deliveryDate: now - BigInt(2 * 86_400_000_000_000),
    updatedAt: now - BigInt(2 * 86_400_000_000_000),
    batteryType: "NMC 300Ah",
    quantity: BigInt(75),
  },
];

const sampleShipments = [
  {
    id: BigInt(1),
    trackingNumber: "TRK-2026-001",
    dispatchedBy: samplePrincipal,
    orderId: BigInt(4),
    carrier: "FastFreight Co.",
    shippedDate: now - BigInt(2 * 86_400_000_000_000),
  },
];

export const mockBackend = {
  createOrder: async (req) => ({
    id: BigInt(5),
    status: OrderStatus.pending,
    createdAt: now,
    createdBy: samplePrincipal,
    deliveryDate: req.deliveryDate,
    updatedAt: now,
    batteryType: req.batteryType,
    quantity: req.quantity,
  }),

  createShipment: async (req) => ({
    id: BigInt(2),
    trackingNumber: req.trackingNumber,
    dispatchedBy: samplePrincipal,
    orderId: req.orderId,
    carrier: req.carrier,
    shippedDate: now,
  }),

  getOrder: async (id) => {
    const order = sampleOrders.find((o) => o.id === id);
    if (!order) return null;
    const shipment = sampleShipments.find((s) => s.orderId === id);
    return { order, shipment };
  },

  getUser: async () => ({
    principal: samplePrincipal,
    role: Role.sales,
    updatedAt: now,
  }),

  listOrders: async () => sampleOrders,

  listShipments: async () => sampleShipments,

  listUsers: async () => [
    { principal: samplePrincipal, role: Role.sales, updatedAt: now },
    {
      principal: Principal.fromText("2vxsx-fae"),
      role: Role.production,
      updatedAt: now,
    },
    {
      principal: Principal.fromText("yjmfg-byp"),
      role: Role.dispatch,
      updatedAt: now,
    },
  ],

  setRole: async (req) => ({
    principal: samplePrincipal,
    role: req.role,
    updatedAt: now,
  }),

  updateOrderStatus: async (req) => {
    const order = sampleOrders.find((o) => o.id === req.id) ?? sampleOrders[0];
    return { ...order, status: req.status, updatedAt: now };
  },
};
