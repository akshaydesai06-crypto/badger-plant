import { OrderStatus, Role } from "@/backend";
import type { Order, UserProfile } from "@/backend";
import Layout from "@/components/Layout";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  useCompleteProduction,
  useOrders,
  useUpdateOrderStatus,
  useUser,
} from "@/hooks/use-backend";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Factory,
  Loader2,
  PackageCheck,
} from "lucide-react";
import { useState } from "react";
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

function formatDate(ts: bigint): string {
  try {
    return new Date(Number(ts) / 1_000_000).toLocaleDateString();
  } catch {
    return "—";
  }
}

// ─── Order Card ─────────────────────────────────────────────────────────────

interface OrderCardProps {
  order: Order;
  index: number;
  isProduction: boolean;
  sectionKey: "queue" | "in_progress" | "completed";
}

function OrderCard({ order, index, isProduction, sectionKey }: OrderCardProps) {
  const updateStatus = useUpdateOrderStatus();
  const completeProduction = useCompleteProduction();
  const [pendingStatus, setPendingStatus] = useState<OrderStatus | null>(null);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [hours, setHours] = useState("");
  const [notes, setNotes] = useState("");

  const isReadOnly = sectionKey === "completed";
  const canStart = isProduction && order.status === OrderStatus.pending;
  const canComplete = isProduction && order.status === OrderStatus.inProduction;

  async function confirmAdvance(next: OrderStatus) {
    setPendingStatus(null);
    try {
      await updateStatus.mutateAsync({ id: order.id, status: next });
      toast.success(`Order #${order.id} → ${STATUS_LABELS[next]}`, {
        description: `${order.batteryType} · ${order.quantity} units`,
      });
    } catch {
      toast.error("Status update failed", {
        description: "Check your connection and try again.",
      });
    }
  }

  async function confirmComplete() {
    const h = Number(hours);
    if (!Number.isFinite(h) || h <= 0) {
      toast.error("Please enter valid hours taken");
      return;
    }
    try {
      await completeProduction.mutateAsync({
        id: order.id,
        hours: BigInt(Math.round(h)),
        notes: notes.trim(),
      });
      setCompleteOpen(false);
      setHours("");
      setNotes("");
      toast.success(`Order #${order.id} → Completed`, {
        description: `${order.batteryType} · ${order.quantity} units`,
      });
    } catch {
      toast.error("Completion failed", {
        description: "Check your connection and try again.",
      });
    }
  }

  const nextStatus = canStart
    ? OrderStatus.inProduction
    : canComplete
      ? OrderStatus.completed
      : null;

  const isMutating = updateStatus.isPending || completeProduction.isPending;

  return (
    <div
      className={`bg-card border rounded-xl p-4 space-y-3 transition-colors ${
        isReadOnly ? "border-border/50 opacity-80" : "border-border"
      }`}
      data-ocid={`production.${sectionKey}.item.${index + 1}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground font-mono tracking-tight">
            #{order.id.toString().padStart(4, "0")}
          </p>
          <p className="text-sm font-semibold text-foreground truncate">
            {order.batteryType}
          </p>
        </div>
        <Badge
          className={`shrink-0 text-xs border font-medium ${STATUS_COLORS[order.status]}`}
          variant="outline"
        >
          {STATUS_LABELS[order.status]}
        </Badge>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="bg-secondary/40 border border-border/50 rounded-lg p-2.5">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">
            Qty
          </p>
          <p className="font-bold text-foreground tabular-nums">
            {order.quantity.toString()}
          </p>
        </div>
        <div className="bg-secondary/40 border border-border/50 rounded-lg p-2.5">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">
            Due
          </p>
          <p className="font-medium text-foreground text-xs">
            {formatDate(order.deliveryDate)}
          </p>
        </div>
      </div>

      {/* Production hours / notes on completed cards */}
      {isReadOnly && (
        <div className="space-y-1.5">
          {order.productionHours !== undefined && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="w-3.5 h-3.5" />
              <span>
                <span className="font-semibold text-foreground">
                  {order.productionHours.toString()}
                </span>{" "}
                hrs taken
              </span>
            </div>
          )}
          {order.productionNotes && (
            <div className="text-xs text-muted-foreground bg-muted/40 border border-border/50 rounded-lg p-2">
              <span className="font-semibold text-foreground">Notes:</span>{" "}
              {order.productionNotes}
            </div>
          )}
        </div>
      )}

      {/* Action — only for Production role, non-completed orders */}
      {canStart && nextStatus && (
        <AlertDialog
          open={pendingStatus === nextStatus}
          onOpenChange={(open) => !open && setPendingStatus(null)}
        >
          <AlertDialogTrigger asChild>
            <Button
              size="sm"
              className="w-full gap-1.5"
              variant="outline"
              disabled={isMutating}
              onClick={() => setPendingStatus(nextStatus)}
              data-ocid={`production.${sectionKey}.start_button.${index + 1}`}
            >
              {isMutating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Factory className="w-3.5 h-3.5" />
              )}
              Start Production
              {!isMutating && <ArrowRight className="w-3 h-3 ml-auto" />}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent data-ocid="production.confirm.dialog">
            <AlertDialogHeader>
              <AlertDialogTitle>Start Production?</AlertDialogTitle>
              <AlertDialogDescription>
                Order{" "}
                <span className="font-mono font-semibold">
                  #{order.id.toString().padStart(4, "0")}
                </span>{" "}
                — <span className="font-medium">{order.batteryType}</span>,{" "}
                {order.quantity.toString()} units will be moved to{" "}
                <strong>{STATUS_LABELS[nextStatus]}</strong>. This action cannot
                be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-ocid="production.confirm.cancel_button">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => confirmAdvance(nextStatus)}
                data-ocid="production.confirm.confirm_button"
              >
                Start Production
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {canComplete && (
        <Dialog open={completeOpen} onOpenChange={setCompleteOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              className="w-full gap-1.5"
              variant="default"
              disabled={isMutating}
              data-ocid={`production.${sectionKey}.complete_button.${index + 1}`}
            >
              {isMutating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              Mark Complete
              {!isMutating && <ArrowRight className="w-3 h-3 ml-auto" />}
            </Button>
          </DialogTrigger>
          <DialogContent data-ocid="production.complete.dialog">
            <DialogHeader>
              <DialogTitle>Complete Production</DialogTitle>
              <DialogDescription>
                Order{" "}
                <span className="font-mono font-semibold">
                  #{order.id.toString().padStart(4, "0")}
                </span>{" "}
                — <span className="font-medium">{order.batteryType}</span>,{" "}
                {order.quantity.toString()} units
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor={`hours-${order.id}`}>Hours Taken</Label>
                <Input
                  id={`hours-${order.id}`}
                  type="number"
                  min={0}
                  step={0.5}
                  placeholder="e.g. 4.5"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  data-ocid="production.complete.hours_input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`notes-${order.id}`}>Production Notes</Label>
                <Textarea
                  id={`notes-${order.id}`}
                  placeholder="Add any notes about this production run..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  data-ocid="production.complete.notes_input"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setCompleteOpen(false)}
                data-ocid="production.complete.cancel_button"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmComplete}
                disabled={isMutating}
                data-ocid="production.complete.confirm_button"
              >
                {isMutating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                )}
                Confirm Complete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// ─── Section ─────────────────────────────────────────────────────────────────

interface SectionProps {
  title: string;
  icon: React.ReactNode;
  orders: Order[];
  isLoading: boolean;
  isProduction: boolean;
  sectionKey: "queue" | "in_progress" | "completed";
  accent?: string;
  emptyText: string;
}

function OrderSection({
  title,
  icon,
  orders,
  isLoading,
  isProduction,
  sectionKey,
  accent = "border-border",
  emptyText,
}: SectionProps) {
  return (
    <section data-ocid={`production.${sectionKey}.section`}>
      <div
        className={`flex items-center gap-2.5 mb-4 pb-2.5 border-b ${accent}`}
      >
        <span className="text-muted-foreground">{icon}</span>
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-widest">
          {title}
        </h2>
        {!isLoading && (
          <span className="ml-auto text-xs font-mono bg-secondary/60 border border-border rounded px-1.5 py-0.5 text-muted-foreground">
            {orders.length}
          </span>
        )}
      </div>

      {isLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
          data-ocid={`production.${sectionKey}.loading_state`}
        >
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[148px] rounded-xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div
          className="flex items-center justify-center h-20 border border-dashed border-border/60 rounded-xl text-muted-foreground text-sm"
          data-ocid={`production.${sectionKey}.empty_state`}
        >
          {emptyText}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {orders.map((order, i) => (
            <OrderCard
              key={order.id.toString()}
              order={order}
              index={i}
              isProduction={isProduction}
              sectionKey={sectionKey}
            />
          ))}
        </div>
      )}
    </section>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function ProductionPage() {
  const { data: orders, isLoading: ordersLoading } = useOrders();
  const { data: user, isLoading: userLoading } = useUser();

  const isLoading = ordersLoading || userLoading;
  const hasProductionRole = (() => {
    const profile = user as UserProfile | null | undefined;
    if (!profile) return false;
    return profile.role === Role.production;
  })();

  const queueOrders =
    orders?.filter((o) => o.status === OrderStatus.pending) ?? [];
  const inProgressOrders =
    orders?.filter((o) => o.status === OrderStatus.inProduction) ?? [];
  const completedOrders = (
    orders?.filter((o) => o.status === OrderStatus.completed) ?? []
  )
    .slice()
    .sort((a, b) => Number(b.deliveryDate) - Number(a.deliveryDate))
    .slice(0, 10);

  const totalActive = queueOrders.length + inProgressOrders.length;

  return (
    <Layout>
      <div className="p-6 space-y-8">
        {/* Page Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">
              Production Floor
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {isLoading
                ? "Loading…"
                : `${totalActive} active · ${completedOrders.length} recently completed`}
            </p>
          </div>
          {!isLoading && hasProductionRole && (
            <Badge
              className="bg-blue-500/15 text-blue-400 border-blue-500/30 text-xs font-medium"
              variant="outline"
            >
              Production Role
            </Badge>
          )}
        </div>

        {/* Queue — Pending */}
        <OrderSection
          title="Queue"
          icon={<Clock className="w-4 h-4" />}
          orders={queueOrders}
          isLoading={isLoading}
          isProduction={hasProductionRole}
          sectionKey="queue"
          accent="border-yellow-500/40"
          emptyText="Queue is empty"
        />

        {/* In Progress */}
        <OrderSection
          title="In Progress"
          icon={<Factory className="w-4 h-4" />}
          orders={inProgressOrders}
          isLoading={isLoading}
          isProduction={hasProductionRole}
          sectionKey="in_progress"
          accent="border-blue-500/40"
          emptyText="Nothing in production"
        />

        {/* Completed — last 10, read-only */}
        <OrderSection
          title="Completed"
          icon={<PackageCheck className="w-4 h-4" />}
          orders={completedOrders}
          isLoading={isLoading}
          isProduction={false}
          sectionKey="completed"
          accent="border-emerald-500/40"
          emptyText="No completed orders yet"
        />
      </div>
    </Layout>
  );
}
