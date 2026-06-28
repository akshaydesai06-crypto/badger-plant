import { OrderStatus, Role } from "@/backend";
import type { Order, Shipment } from "@/backend";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCreateShipment,
  useOrders,
  useShipments,
  useUser,
} from "@/hooks/use-backend";
import { AlertCircle, Package, Truck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

function formatDate(ts: bigint): string {
  try {
    return new Date(Number(ts) / 1_000_000).toLocaleDateString();
  } catch {
    return "—";
  }
}

// ─── Ready-to-Ship Card ──────────────────────────────────────────────────────

interface ShipOrderCardProps {
  order: Order;
  index: number;
  isDispatch: boolean;
}

function ShipOrderCard({ order, index, isDispatch }: ShipOrderCardProps) {
  const createShipment = useCreateShipment();
  const [open, setOpen] = useState(false);
  const [carrier, setCarrier] = useState("");
  const [tracking, setTracking] = useState("");

  function handleClose() {
    setOpen(false);
    setCarrier("");
    setTracking("");
  }

  async function handleShip() {
    if (!tracking.trim() || !carrier.trim()) return;
    try {
      await createShipment.mutateAsync({
        orderId: order.id,
        trackingNumber: tracking.trim(),
        carrier: carrier.trim(),
      });
      toast.success(`Order #${order.id} shipped`);
      handleClose();
    } catch {
      toast.error("Failed to record shipment");
    }
  }

  const canSubmit = carrier.trim().length > 0 && tracking.trim().length > 0;

  return (
    <>
      <div
        className="bg-card border border-border rounded-lg p-4 space-y-3 hover:border-primary/40 transition-colors"
        data-ocid={`dispatch.order.item.${index + 1}`}
      >
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-mono text-muted-foreground tracking-wider">
              ORDER #{order.id.toString()}
            </p>
            <p className="text-sm font-semibold text-foreground truncate mt-0.5">
              {order.batteryType}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {order.customerName}
            </p>
            <p className="text-[10px] text-muted-foreground/60 mt-0.5">
              v{order.version?.toString() ?? "1"}
            </p>
          </div>
          <Badge
            variant="outline"
            className="shrink-0 text-xs border-emerald-500/40 text-emerald-400 bg-emerald-500/10"
          >
            Ready
          </Badge>
        </div>

        {/* Data grid */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-muted/40 rounded px-3 py-2">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-0.5">
              Qty
            </p>
            <p className="text-sm font-bold text-foreground tabular-nums">
              {order.quantity.toString()}
            </p>
          </div>
          <div className="bg-muted/40 rounded px-3 py-2">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-0.5">
              Due
            </p>
            <p className="text-sm font-medium text-foreground">
              {formatDate(order.deliveryDate)}
            </p>
          </div>
        </div>

        {/* Production info */}
        {(order.productionHours != null || order.productionNotes) && (
          <div className="bg-muted/40 rounded px-3 py-2 space-y-1">
            {order.productionHours != null && (
              <p className="text-xs text-foreground">
                <span className="text-muted-foreground">Hours:</span>{" "}
                <span className="font-semibold tabular-nums">
                  {order.productionHours.toString()}h
                </span>
              </p>
            )}
            {order.productionNotes && (
              <p className="text-xs text-muted-foreground leading-snug">
                {order.productionNotes}
              </p>
            )}
          </div>
        )}

        {/* Action — only for Dispatch role */}
        {isDispatch ? (
          <Button
            size="sm"
            className="w-full gap-1.5 font-semibold"
            onClick={() => setOpen(true)}
            data-ocid={`dispatch.ship.${index + 1}.open_modal_button`}
          >
            <Truck className="w-3.5 h-3.5" />
            Ship Order
          </Button>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground py-1">
            <AlertCircle className="w-3.5 h-3.5" />
            Dispatch role required to ship
          </div>
        )}
      </div>

      {/* Ship dialog */}
      <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
        <DialogContent
          className="bg-card border-border max-w-md"
          data-ocid={`dispatch.ship.${index + 1}.dialog`}
        >
          <DialogHeader>
            <DialogTitle className="font-display text-lg">
              Ship Order #{order.id.toString()}
            </DialogTitle>
            <p className="text-sm text-muted-foreground">
              {order.batteryType} · {order.quantity.toString()} units · Due{" "}
              {formatDate(order.deliveryDate)}
            </p>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor={`carrier-${index}`}>Carrier Name</Label>
              <Input
                id={`carrier-${index}`}
                placeholder="e.g. FedEx, DHL, UPS"
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                data-ocid={`dispatch.carrier.${index + 1}.input`}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`tracking-${index}`}>Tracking Number</Label>
              <Input
                id={`tracking-${index}`}
                placeholder="e.g. 1Z999AA10123456784"
                value={tracking}
                onChange={(e) => setTracking(e.target.value)}
                data-ocid={`dispatch.tracking.${index + 1}.input`}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              data-ocid={`dispatch.ship.${index + 1}.cancel_button`}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleShip}
              disabled={createShipment.isPending || !canSubmit}
              data-ocid={`dispatch.ship.${index + 1}.confirm_button`}
            >
              {createShipment.isPending ? "Recording…" : "Confirm Shipment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── Shipment History Table ──────────────────────────────────────────────────

interface ShipmentRowProps {
  shipment: Shipment;
  order: Order | undefined;
  index: number;
}

function ShipmentRow({ shipment, order, index }: ShipmentRowProps) {
  return (
    <tr
      className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
      data-ocid={`dispatch.shipment.item.${index + 1}`}
    >
      <td className="px-4 py-3 text-xs font-mono text-muted-foreground whitespace-nowrap">
        #{shipment.orderId.toString()}
      </td>
      <td className="px-4 py-3 text-sm text-foreground">
        {order?.batteryType ?? <span className="text-muted-foreground">—</span>}
      </td>
      <td className="px-4 py-3 text-sm tabular-nums text-right text-foreground">
        {order ? order.quantity.toString() : "—"}
      </td>
      <td className="px-4 py-3 text-sm text-foreground">{shipment.carrier}</td>
      <td className="px-4 py-3 text-xs font-mono text-muted-foreground">
        {shipment.trackingNumber}
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <Badge
          variant="outline"
          className="text-xs border-orange-500/40 text-orange-400 bg-orange-500/10"
        >
          {formatDate(shipment.shippedDate)}
        </Badge>
      </td>
    </tr>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function DispatchPage() {
  const { data: user } = useUser();
  const {
    data: orders,
    isLoading: ordersLoading,
    isError: ordersError,
  } = useOrders();
  const {
    data: shipments,
    isLoading: shipmentsLoading,
    isError: shipmentsError,
  } = useShipments();

  const isLoading = ordersLoading || shipmentsLoading;
  const hasError = ordersError || shipmentsError;
  const isDispatch = user?.role === Role.dispatch;

  const readyOrders =
    orders?.filter((o) => o.status === OrderStatus.completed) ?? [];
  const shippedOrders =
    orders?.filter((o) => o.status === OrderStatus.shipped) ?? [];

  // Build an orderId → Order map for history table joins
  const orderMap = new Map((orders ?? []).map((o) => [o.id.toString(), o]));

  return (
    <Layout>
      <div className="p-6 space-y-8 max-w-7xl">
        {/* Page header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">
              Dispatch
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {readyOrders.length} ready to ship · {shippedOrders.length}{" "}
              shipped
            </p>
          </div>
          {isDispatch && (
            <Badge
              variant="outline"
              className="border-primary/40 text-primary bg-primary/10 text-xs px-3 py-1"
            >
              <Truck className="w-3 h-3 mr-1.5" />
              Dispatch Team
            </Badge>
          )}
        </div>

        {/* Error state */}
        {hasError && (
          <div
            className="flex items-center gap-3 p-4 rounded-lg border border-destructive/30 bg-destructive/10 text-destructive text-sm"
            data-ocid="dispatch.error_state"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            Failed to load dispatch data. Please refresh.
          </div>
        )}

        {/* ── Ready to Ship ─────────────────────────────────────────── */}
        <section data-ocid="dispatch.ready.section">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
              Ready to Ship
            </h2>
            {!isLoading && (
              <span className="text-xs font-semibold text-foreground bg-muted px-2 py-0.5 rounded-full">
                {readyOrders.length}
              </span>
            )}
          </div>

          {isLoading ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
              data-ocid="dispatch.ready.loading_state"
            >
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-40 rounded-lg" />
              ))}
            </div>
          ) : readyOrders.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {readyOrders.map((o, i) => (
                <ShipOrderCard
                  key={o.id.toString()}
                  order={o}
                  index={i}
                  isDispatch={isDispatch}
                />
              ))}
            </div>
          ) : (
            <div
              className="flex flex-col items-center justify-center gap-2 h-28 border border-dashed border-border rounded-lg text-muted-foreground"
              data-ocid="dispatch.ready.empty_state"
            >
              <Package className="w-6 h-6 opacity-30" />
              <p className="text-sm">No completed orders ready to ship</p>
            </div>
          )}
        </section>

        {/* ── Shipment History ──────────────────────────────────────── */}
        <section data-ocid="dispatch.history.section">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
              Shipment History
            </h2>
            {!isLoading && (
              <span className="text-xs font-semibold text-foreground bg-muted px-2 py-0.5 rounded-full">
                {shipments?.length ?? 0}
              </span>
            )}
          </div>

          {isLoading ? (
            <div
              className="space-y-2"
              data-ocid="dispatch.history.loading_state"
            >
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 rounded-lg" />
              ))}
            </div>
          ) : shipments && shipments.length > 0 ? (
            <div className="rounded-lg border border-border overflow-hidden bg-card">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px]">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        Order ID
                      </th>
                      <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        Battery Type
                      </th>
                      <th className="px-4 py-3 text-right text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        Qty
                      </th>
                      <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        Carrier
                      </th>
                      <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        Tracking #
                      </th>
                      <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        Shipped
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {shipments.map((s, i) => (
                      <ShipmentRow
                        key={s.id.toString()}
                        shipment={s}
                        order={orderMap.get(s.orderId.toString())}
                        index={i}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div
              className="flex flex-col items-center justify-center gap-2 py-12 border border-dashed border-border rounded-lg"
              data-ocid="dispatch.history.empty_state"
            >
              <Truck className="w-8 h-8 text-muted-foreground/25" />
              <p className="text-sm text-muted-foreground">
                No shipments recorded yet
              </p>
              {!isDispatch && (
                <p className="text-xs text-muted-foreground/60">
                  Shipments are recorded by the Dispatch team
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}
