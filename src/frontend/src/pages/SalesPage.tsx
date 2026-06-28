import { type BatteryModel, OrderStatus, Role } from "@/backend";
import type { Order } from "@/backend";
import Layout from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useBatteryModels,
  useCreateOrder,
  useExportOrders,
  useImportOrders,
  useSearchOrders,
  useUpdateOrder,
  useUser,
} from "@/hooks/use-backend";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Download,
  Pencil,
  Plus,
  ShoppingCart,
  Upload,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const STATUS_COLORS: Record<OrderStatus, string> = {
  [OrderStatus.pending]:
    "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  [OrderStatus.inProduction]: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  [OrderStatus.completed]:
    "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  [OrderStatus.shipped]:
    "bg-orange-500/15 text-orange-400 border-orange-500/30",
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.pending]: "Pending",
  [OrderStatus.inProduction]: "In Production",
  [OrderStatus.completed]: "Completed",
  [OrderStatus.shipped]: "Shipped",
};

interface FormErrors {
  customerName?: string;
  batteryModelId?: string;
  batteryType?: string;
  quantity?: string;
  deliveryDate?: string;
  unitPrice?: string;
  gstPercent?: string;
}

function formatDate(ts: bigint): string {
  try {
    return new Date(Number(ts) / 1_000_000).toLocaleDateString();
  } catch {
    return "—";
  }
}

function OrderRow({
  order,
  index,
  isSales,
  onEdit,
}: {
  order: Order;
  index: number;
  isSales: boolean;
  onEdit: (order: Order) => void;
}) {
  const color = STATUS_COLORS[order.status];
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <tr
        className="border-b border-border hover:bg-secondary/30 transition-colors"
        data-ocid={`sales.order.item.${index + 1}`}
      >
        <td className="px-4 py-3 text-sm font-mono text-muted-foreground">
          #{order.id.toString()}
        </td>
        <td className="px-4 py-3 text-sm font-medium text-foreground">
          {order.customerName}
        </td>
        <td className="px-4 py-3 text-sm font-medium text-foreground">
          {order.batteryType}
        </td>
        <td className="px-4 py-3 text-sm text-right text-foreground font-semibold">
          {order.quantity.toString()}
        </td>
        <td className="px-4 py-3 text-sm text-muted-foreground">
          {formatDate(order.deliveryDate)}
        </td>
        <td className="px-4 py-3">
          <Badge className={`text-xs border ${color}`} variant="outline">
            {STATUS_LABELS[order.status]}
          </Badge>
        </td>
        <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
          {formatDate(order.createdAt)}
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-2">
            {isSales && order.status === OrderStatus.pending && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => onEdit(order)}
                data-ocid={`sales.order.edit_button.${index + 1}`}
                aria-label="Edit order"
              >
                <Pencil className="w-4 h-4" />
              </Button>
            )}
            {order.changeLog.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => setExpanded((v) => !v)}
                data-ocid={`sales.order.version_toggle.${index + 1}`}
                aria-label="Toggle version history"
              >
                {expanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </Button>
            )}
          </div>
        </td>
      </tr>
      {expanded && order.changeLog.length > 0 && (
        <tr>
          <td colSpan={8} className="px-4 py-3 bg-muted/30">
            <div
              className="space-y-2"
              data-ocid={`sales.order.version_history.${index + 1}`}
            >
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Version History
              </p>
              <div className="space-y-1">
                {order.changeLog.map((entry) => (
                  <div
                    key={`${entry.version}-${entry.changedAt.toString()}`}
                    className="text-xs text-muted-foreground flex items-start gap-2"
                  >
                    <span className="font-mono text-foreground shrink-0">
                      v{entry.version}
                    </span>
                    <span className="shrink-0">•</span>
                    <span className="shrink-0">
                      {formatDate(entry.changedAt)}
                    </span>
                    <span className="shrink-0">•</span>
                    <span className="font-mono text-foreground/70 shrink-0">
                      {entry.changedBy.toString().slice(0, 12)}…
                    </span>
                    <span className="shrink-0">•</span>
                    <span className="break-words">{entry.changes}</span>
                  </div>
                ))}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default function SalesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("__all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data: orders, isLoading: ordersLoading } = useSearchOrders(
    searchQuery,
    statusFilter,
    startDate,
    endDate,
  );
  const { data: user, isLoading: userLoading } = useUser();
  const { data: batteryModels } = useBatteryModels();
  const createOrder = useCreateOrder();
  const updateOrder = useUpdateOrder();
  const exportOrders = useExportOrders();
  const importOrders = useImportOrders();
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [batteryType, setBatteryType] = useState("");
  const [batteryModelId, setBatteryModelId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [gstPercent, setGstPercent] = useState("");
  const [advancePayment, setAdvancePayment] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [roleError, setRoleError] = useState(false);

  const isSales = user?.role === Role.sales;
  const isLoading = ordersLoading || userLoading;

  const modelMap = useMemo(() => {
    const m = new Map<string, BatteryModel>();
    for (const bm of batteryModels ?? []) m.set(bm.id.toString(), bm);
    return m;
  }, [batteryModels]);

  const qty = Number(quantity);
  const price = Number(unitPrice);
  const gst = Number(gstPercent);
  const subtotal = qty > 0 && price > 0 ? qty * price : 0;
  const gstAmount = subtotal > 0 && gst > 0 ? subtotal * (gst / 100) : 0;
  const orderTotal = subtotal + gstAmount;

  function validateForm(): boolean {
    const next: FormErrors = {};
    if (!customerName.trim())
      next.customerName = "Dealer / customer name is required.";
    if (!batteryModelId) next.batteryModelId = "Please select a battery model.";
    const q = Number(quantity);
    if (!quantity || !Number.isInteger(q) || q <= 0)
      next.quantity = "Quantity must be a positive whole number.";
    const p = Number(unitPrice);
    if (unitPrice === "" || Number.isNaN(p) || p < 0)
      next.unitPrice = "Unit price must be a valid number.";
    const g = Number(gstPercent);
    if (gstPercent === "" || Number.isNaN(g) || g < 0 || g > 100)
      next.gstPercent = "GST must be 0–100.";
    if (!deliveryDate) {
      next.deliveryDate = "Delivery date is required.";
    } else {
      const selected = new Date(deliveryDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selected <= today)
        next.deliveryDate = "Delivery date must be in the future.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleOpenDialog() {
    if (!isSales) {
      setRoleError(true);
      return;
    }
    setRoleError(false);
    setOpen(true);
  }

  function handleClose() {
    setOpen(false);
    setCustomerName("");
    setBatteryModelId("");
    setBatteryType("");
    setQuantity("");
    setDeliveryDate("");
    setUnitPrice("");
    setGstPercent("");
    setAdvancePayment("");
    setErrors({});
    setRoleError(false);
  }

  function handleEditOpen(order: Order) {
    if (!isSales) {
      setRoleError(true);
      return;
    }
    setRoleError(false);
    setEditingOrder(order);
    setCustomerName(order.customerName);
    setBatteryModelId(order.batteryModelId.toString());
    setBatteryType(order.batteryType);
    setQuantity(order.quantity.toString());
    setUnitPrice(order.unitPrice.toString());
    setGstPercent(order.gstPercent.toString());
    setAdvancePayment(order.advancePayment.toString());
    const d = new Date(Number(order.deliveryDate) / 1_000_000);
    setDeliveryDate(d.toISOString().split("T")[0]);
    setErrors({});
    setEditOpen(true);
  }

  function handleEditClose() {
    setEditOpen(false);
    setEditingOrder(null);
    setCustomerName("");
    setBatteryModelId("");
    setBatteryType("");
    setQuantity("");
    setDeliveryDate("");
    setUnitPrice("");
    setGstPercent("");
    setAdvancePayment("");
    setErrors({});
  }

  async function handleEditSave() {
    if (!editingOrder) return;
    if (!validateForm()) return;
    try {
      await updateOrder.mutateAsync({
        id: editingOrder.id,
        customerName: customerName.trim(),
        batteryType: batteryType.trim(),
        quantity: BigInt(quantity),
        deliveryDate: BigInt(new Date(deliveryDate).getTime() * 1_000_000),
      });
      toast.success("Order updated successfully");
      handleEditClose();
    } catch {
      toast.error("Failed to update order. Please try again.");
    }
  }

  async function handleCreate() {
    if (!validateForm()) return;
    try {
      await createOrder.mutateAsync({
        customerName: customerName.trim(),
        batteryType: batteryType.trim(),
        batteryModelId: BigInt(batteryModelId),
        quantity: BigInt(quantity),
        deliveryDate: BigInt(new Date(deliveryDate).getTime() * 1_000_000),
        unitPrice: Number(unitPrice),
        gstPercent: Number(gstPercent),
        advancePayment: Number(advancePayment) || 0,
      });
      toast.success("Order created successfully");
      handleClose();
    } catch {
      toast.error("Failed to create order. Please try again.");
    }
  }

  const todayMin = new Date().toISOString().split("T")[0];

  return (
    <Layout>
      <div className="p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">
              Sales Orders
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {orders?.length ?? 0} total orders
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="gap-2"
                disabled={exportOrders.isPending || ordersLoading}
                onClick={async () => {
                  try {
                    const data = await exportOrders.mutateAsync();
                    const headers = [
                      "ID",
                      "Customer",
                      "Battery Type",
                      "Quantity",
                      "Delivery Date",
                      "Status",
                      "Version",
                      "Production Hours",
                      "Production Notes",
                      "Created At",
                      "Updated At",
                      "Created By",
                    ];
                    const rows = data.map((o) => [
                      o.id.toString(),
                      o.customerName,
                      o.batteryType,
                      o.quantity.toString(),
                      formatDate(o.deliveryDate),
                      o.status,
                      o.version,
                      o.productionHours?.toString() ?? "",
                      o.productionNotes ?? "",
                      formatDate(o.createdAt),
                      formatDate(o.updatedAt),
                      o.createdBy.toString(),
                    ]);
                    const csv = [headers, ...rows]
                      .map((r) =>
                        r
                          .map((c) =>
                            c.includes(",") || c.includes('"')
                              ? `"${c.replace(/"/g, '""')}"`
                              : c,
                          )
                          .join(","),
                      )
                      .join("\n");
                    const blob = new Blob([csv], {
                      type: "text/csv;charset=utf-8;",
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `badger-orders-${new Date().toISOString().split("T")[0]}.csv`;
                    a.click();
                    URL.revokeObjectURL(url);
                    toast.success("Orders exported successfully");
                  } catch {
                    toast.error("Failed to export orders");
                  }
                }}
                data-ocid="sales.export.primary_button"
              >
                <Download className="w-4 h-4" />
                Export
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                disabled={importOrders.isPending || ordersLoading}
                onClick={() =>
                  document.getElementById("sales-import-input")?.click()
                }
                data-ocid="sales.import.primary_button"
              >
                <Upload className="w-4 h-4" />
                Import
              </Button>
              <input
                id="sales-import-input"
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const text = await file.text();
                  const lines = text
                    .split("\n")
                    .map((l) => l.trim())
                    .filter((l) => l.length > 0);
                  if (lines.length < 2) {
                    toast.error("CSV file is empty or missing data");
                    return;
                  }
                  const header = lines[0]
                    .split(",")
                    .map((h) => h.trim().toLowerCase());
                  const customerIdx = header.indexOf("customer");
                  const batteryIdx = header.indexOf("battery type");
                  const qtyIdx = header.indexOf("quantity");
                  const dateIdx = header.indexOf("delivery date");
                  if (
                    customerIdx === -1 ||
                    batteryIdx === -1 ||
                    qtyIdx === -1 ||
                    dateIdx === -1
                  ) {
                    toast.error(
                      "CSV missing required columns: Customer, Battery Type, Quantity, Delivery Date",
                    );
                    return;
                  }
                  const priceIdx = header.indexOf("unit price");
                  const gstIdx = header.indexOf("gst%");
                  const advanceIdx = header.indexOf("advance");
                  const items: Array<{
                    customerName: string;
                    batteryType: string;
                    quantity: bigint;
                    deliveryDate: bigint;
                    unitPrice: number;
                    gstPercent: number;
                    advancePayment: number;
                    batteryModelId: bigint;
                  }> = [];
                  for (let i = 1; i < lines.length; i++) {
                    const cols = lines[i].split(",").map((c) => c.trim());
                    if (
                      cols.length <
                      Math.max(customerIdx, batteryIdx, qtyIdx, dateIdx) + 1
                    )
                      continue;
                    const qty = Number(cols[qtyIdx]);
                    if (!Number.isInteger(qty) || qty <= 0) continue;
                    const d = new Date(cols[dateIdx]);
                    if (Number.isNaN(d.getTime())) continue;
                    items.push({
                      customerName: cols[customerIdx] ?? "",
                      batteryType: cols[batteryIdx] ?? "",
                      quantity: BigInt(qty),
                      deliveryDate: BigInt(d.getTime() * 1_000_000),
                      unitPrice:
                        priceIdx >= 0 ? Number(cols[priceIdx]) || 0 : 0,
                      gstPercent: gstIdx >= 0 ? Number(cols[gstIdx]) || 0 : 0,
                      advancePayment:
                        advanceIdx >= 0 ? Number(cols[advanceIdx]) || 0 : 0,
                      batteryModelId: BigInt(0),
                    });
                  }
                  if (items.length === 0) {
                    toast.error("No valid orders found in CSV");
                    return;
                  }
                  try {
                    await importOrders.mutateAsync(items);
                    toast.success(
                      `${items.length} orders imported successfully`,
                    );
                  } catch {
                    toast.error("Failed to import orders");
                  }
                  e.target.value = "";
                }}
                data-ocid="sales.import.input"
              />
              <Button
                onClick={handleOpenDialog}
                className="gap-2"
                disabled={userLoading}
                data-ocid="sales.new_order.primary_button"
              >
                <Plus className="w-4 h-4" />
                New Order
              </Button>
            </div>
            {roleError && (
              <p
                className="text-xs text-destructive flex items-center gap-1 mt-0.5"
                data-ocid="sales.role.error_state"
              >
                <AlertTriangle className="w-3 h-3 shrink-0" />
                Only Sales team members can create orders.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <Label
              htmlFor="search-query"
              className="text-xs text-muted-foreground mb-1 block"
            >
              Search
            </Label>
            <Input
              id="search-query"
              placeholder="Search by dealer or order ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-ocid="sales.search.input"
            />
          </div>
          <div className="w-44">
            <Label
              htmlFor="status-filter"
              className="text-xs text-muted-foreground mb-1 block"
            >
              Status
            </Label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger id="status-filter" data-ocid="sales.status.select">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all">All</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="inProduction">In Production</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-40">
            <Label
              htmlFor="start-date"
              className="text-xs text-muted-foreground mb-1 block"
            >
              From
            </Label>
            <Input
              id="start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              data-ocid="sales.start_date.input"
            />
          </div>
          <div className="w-40">
            <Label
              htmlFor="end-date"
              className="text-xs text-muted-foreground mb-1 block"
            >
              To
            </Label>
            <Input
              id="end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              data-ocid="sales.end_date.input"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("__all");
              setStartDate("");
              setEndDate("");
            }}
            data-ocid="sales.clear_filters.button"
          >
            Clear Filters
          </Button>
        </div>

        <div className="rounded-xl border border-border overflow-hidden bg-card">
          {isLoading ? (
            <div className="p-4 space-y-3" data-ocid="sales.loading_state">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-10 rounded" />
              ))}
            </div>
          ) : orders && orders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground text-left uppercase tracking-wide">
                      Order ID
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground text-left uppercase tracking-wide">
                      Customer
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground text-left uppercase tracking-wide">
                      Battery Type
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground text-right uppercase tracking-wide">
                      Qty
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground text-left uppercase tracking-wide">
                      Due Date
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground text-left uppercase tracking-wide">
                      Status
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground text-left uppercase tracking-wide">
                      Created
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground text-left uppercase tracking-wide">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o, i) => (
                    <OrderRow
                      key={o.id.toString()}
                      order={o}
                      index={i}
                      isSales={isSales}
                      onEdit={handleEditOpen}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div
              className="flex flex-col items-center justify-center py-16 space-y-4"
              data-ocid="sales.empty_state"
            >
              <ShoppingCart className="w-12 h-12 text-muted-foreground/30" />
              <p className="text-muted-foreground font-medium">No orders yet</p>
              {isSales && (
                <Button
                  variant="outline"
                  onClick={() => setOpen(true)}
                  data-ocid="sales.empty_create_button"
                >
                  Create first order
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <Dialog
        open={open}
        onOpenChange={(v) => {
          if (!v) handleClose();
          else setOpen(true);
        }}
      >
        <DialogContent
          className="bg-card border-border"
          data-ocid="sales.create_order.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">New Sales Order</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {/* Customer */}
            <div className="space-y-1.5">
              <Label htmlFor="customer-name">Dealer / Customer Name</Label>
              <Input
                id="customer-name"
                placeholder="e.g. Acme Batteries Ltd"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (errors.customerName)
                    setErrors((p) => ({ ...p, customerName: undefined }));
                }}
                data-ocid="sales.customer_name.input"
              />
              {errors.customerName && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="sales.customer_name.field_error"
                >
                  {errors.customerName}
                </p>
              )}
            </div>
            {/* Battery Model */}
            <div className="space-y-1.5">
              <Label>Battery Model</Label>
              <Select
                value={batteryModelId || "__none"}
                onValueChange={(val) => {
                  if (val === "__none") return;
                  const model = modelMap.get(val);
                  if (model) {
                    setBatteryModelId(model.id.toString());
                    setBatteryType(model.name);
                    setUnitPrice(model.basePrice.toString());
                    setGstPercent(model.gstRate.toString());
                    setErrors((p) => ({ ...p, batteryModelId: undefined }));
                  }
                }}
              >
                <SelectTrigger data-ocid="sales.battery_model.select">
                  <SelectValue placeholder="Select battery model" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none" disabled>
                    Select battery model
                  </SelectItem>
                  {(batteryModels ?? []).map((m) => (
                    <SelectItem key={m.id.toString()} value={m.id.toString()}>
                      {m.name} — ₹{m.basePrice.toLocaleString("en-IN")} +{" "}
                      {m.gstRate}% GST
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.batteryModelId && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="sales.battery_model.field_error"
                >
                  {errors.batteryModelId}
                </p>
              )}
            </div>
            {/* Qty + Unit Price */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="25"
                  value={quantity}
                  onChange={(e) => {
                    setQuantity(e.target.value);
                    if (errors.quantity)
                      setErrors((p) => ({ ...p, quantity: undefined }));
                  }}
                  data-ocid="sales.quantity.input"
                />
                {errors.quantity && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="sales.quantity.field_error"
                  >
                    {errors.quantity}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="unit-price">Unit Price (₹)</Label>
                <Input
                  id="unit-price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="5000"
                  value={unitPrice}
                  onChange={(e) => {
                    setUnitPrice(e.target.value);
                    if (errors.unitPrice)
                      setErrors((p) => ({ ...p, unitPrice: undefined }));
                  }}
                  data-ocid="sales.unit_price.input"
                />
                {errors.unitPrice && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="sales.unit_price.field_error"
                  >
                    {errors.unitPrice}
                  </p>
                )}
              </div>
            </div>
            {/* GST + Advance */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="gst-percent">GST (%)</Label>
                <Input
                  id="gst-percent"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  placeholder="18"
                  value={gstPercent}
                  onChange={(e) => {
                    setGstPercent(e.target.value);
                    if (errors.gstPercent)
                      setErrors((p) => ({ ...p, gstPercent: undefined }));
                  }}
                  data-ocid="sales.gst_percent.input"
                />
                {errors.gstPercent && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="sales.gst_percent.field_error"
                  >
                    {errors.gstPercent}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="advance-payment">Advance (₹)</Label>
                <Input
                  id="advance-payment"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0"
                  value={advancePayment}
                  onChange={(e) => setAdvancePayment(e.target.value)}
                  data-ocid="sales.advance_payment.input"
                />
              </div>
            </div>
            {/* Delivery Date */}
            <div className="space-y-1.5">
              <Label htmlFor="delivery-date">Delivery Date</Label>
              <Input
                id="delivery-date"
                type="date"
                min={todayMin}
                value={deliveryDate}
                onChange={(e) => {
                  setDeliveryDate(e.target.value);
                  if (errors.deliveryDate)
                    setErrors((p) => ({ ...p, deliveryDate: undefined }));
                }}
                data-ocid="sales.delivery_date.input"
              />
              {errors.deliveryDate && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="sales.delivery_date.field_error"
                >
                  {errors.deliveryDate}
                </p>
              )}
            </div>
            {/* Auto-calculated total */}
            {orderTotal > 0 && (
              <div className="bg-muted/40 border border-border rounded-lg p-3 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium text-foreground tabular-nums">
                    ₹
                    {subtotal.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    GST ({gstPercent}%)
                  </span>
                  <span className="font-medium text-foreground tabular-nums">
                    ₹
                    {gstAmount.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-1 mt-1">
                  <span className="font-semibold text-foreground">Total</span>
                  <span className="font-bold text-primary tabular-nums">
                    ₹
                    {orderTotal.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              data-ocid="sales.create_order.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleCreate}
              disabled={createOrder.isPending}
              data-ocid="sales.create_order.submit_button"
            >
              {createOrder.isPending ? "Creating…" : "Create Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={editOpen}
        onOpenChange={(v) => {
          if (!v) handleEditClose();
          else setEditOpen(true);
        }}
      >
        <DialogContent
          className="bg-card border-border"
          data-ocid="sales.edit_order.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              Edit Order #{editingOrder?.id.toString()}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-customer-name">Dealer / Customer Name</Label>
              <Input
                id="edit-customer-name"
                placeholder="e.g. Acme Batteries Ltd"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (errors.customerName)
                    setErrors((p) => ({ ...p, customerName: undefined }));
                }}
                onBlur={() => {
                  if (!customerName.trim())
                    setErrors((p) => ({
                      ...p,
                      customerName: "Dealer / customer name is required.",
                    }));
                }}
                data-ocid="sales.edit_customer_name.input"
              />
              {errors.customerName && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="sales.edit_customer_name.field_error"
                >
                  {errors.customerName}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-battery-type">Battery Type</Label>
              <Input
                id="edit-battery-type"
                placeholder="e.g. Li-Ion 48V 100Ah"
                value={batteryType}
                onChange={(e) => {
                  setBatteryType(e.target.value);
                  if (errors.batteryType)
                    setErrors((p) => ({ ...p, batteryType: undefined }));
                }}
                onBlur={() => {
                  if (!batteryType.trim())
                    setErrors((p) => ({
                      ...p,
                      batteryType: "Battery type is required.",
                    }));
                }}
                data-ocid="sales.edit_battery_type.input"
              />
              {errors.batteryType && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="sales.edit_battery_type.field_error"
                >
                  {errors.batteryType}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-quantity">Quantity</Label>
              <Input
                id="edit-quantity"
                type="number"
                min="1"
                step="1"
                placeholder="20"
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  if (errors.quantity)
                    setErrors((p) => ({ ...p, quantity: undefined }));
                }}
                onBlur={() => {
                  const qty = Number(quantity);
                  if (!quantity || !Number.isInteger(qty) || qty <= 0)
                    setErrors((p) => ({
                      ...p,
                      quantity: "Quantity must be a positive whole number.",
                    }));
                }}
                data-ocid="sales.edit_quantity.input"
              />
              {errors.quantity && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="sales.edit_quantity.field_error"
                >
                  {errors.quantity}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-delivery-date">Delivery Date</Label>
              <Input
                id="edit-delivery-date"
                type="date"
                min={todayMin}
                value={deliveryDate}
                onChange={(e) => {
                  setDeliveryDate(e.target.value);
                  if (errors.deliveryDate)
                    setErrors((p) => ({ ...p, deliveryDate: undefined }));
                }}
                onBlur={() => {
                  if (!deliveryDate) {
                    setErrors((p) => ({
                      ...p,
                      deliveryDate: "Delivery date is required.",
                    }));
                  } else {
                    const selected = new Date(deliveryDate);
                    const todayDate = new Date();
                    todayDate.setHours(0, 0, 0, 0);
                    if (selected <= todayDate)
                      setErrors((p) => ({
                        ...p,
                        deliveryDate: "Delivery date must be in the future.",
                      }));
                  }
                }}
                data-ocid="sales.edit_delivery_date.input"
              />
              {errors.deliveryDate && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="sales.edit_delivery_date.field_error"
                >
                  {errors.deliveryDate}
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleEditClose}
              data-ocid="sales.edit_order.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleEditSave}
              disabled={updateOrder.isPending}
              data-ocid="sales.edit_order.submit_button"
            >
              {updateOrder.isPending ? "Saving…" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
