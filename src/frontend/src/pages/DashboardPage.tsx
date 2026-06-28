import { OrderStatus } from "@/backend";
import type { Order } from "@/backend";
import Layout from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAddChatMessage,
  useOrderChat,
  useOrders,
  useUsers,
} from "@/hooks/use-backend";
import type { Principal } from "@icp-sdk/core/principal";
import {
  CheckCircle2,
  Factory,
  MessageCircle,
  Send,
  ShoppingCart,
  Truck,
  X,
} from "lucide-react";
import { useState } from "react";

const STATUS_CONFIG = {
  [OrderStatus.pending]: {
    label: "Pending",
    color: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
    bg: "bg-yellow-500/10 border-yellow-500/20",
    header: "text-yellow-400",
    icon: ShoppingCart,
  },
  [OrderStatus.inProduction]: {
    label: "In Production",
    color: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    bg: "bg-blue-500/10 border-blue-500/20",
    header: "text-blue-400",
    icon: Factory,
  },
  [OrderStatus.completed]: {
    label: "Completed",
    color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    bg: "bg-emerald-500/10 border-emerald-500/20",
    header: "text-emerald-400",
    icon: CheckCircle2,
  },
  [OrderStatus.shipped]: {
    label: "Shipped",
    color: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    bg: "bg-orange-500/10 border-orange-500/20",
    header: "text-orange-400",
    icon: Truck,
  },
};

const PIPELINE_COLUMNS: OrderStatus[] = [
  OrderStatus.pending,
  OrderStatus.inProduction,
  OrderStatus.completed,
  OrderStatus.shipped,
];

function formatDate(ts: bigint): string {
  try {
    return new Date(Number(ts) / 1_000_000).toLocaleDateString();
  } catch {
    return "—";
  }
}

function OrderCard({
  order,
  index,
  onOpenChat,
}: {
  order: Order;
  index: number;
  onOpenChat: (id: bigint) => void;
}) {
  const config = STATUS_CONFIG[order.status];
  const principalStr = order.createdBy.toString();
  const shortCustomer =
    principalStr.length > 12
      ? `${principalStr.slice(0, 5)}…${principalStr.slice(-4)}`
      : principalStr;

  return (
    <div
      className={`rounded-lg border p-3.5 space-y-3 transition-colors hover:brightness-110 ${config.bg}`}
      data-ocid={`order.item.${index + 1}`}
    >
      {/* Order ID + Battery type + version */}
      <div className="space-y-0.5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-mono text-muted-foreground uppercase tracking-wide">
            Order #{order.id.toString()}
          </p>
          <span className="text-[10px] font-mono text-muted-foreground">
            v{order.version}
          </span>
        </div>
        <p className="text-sm font-bold text-foreground truncate leading-tight">
          {order.batteryType}
        </p>
      </div>

      {/* Detail grid */}
      <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
        <span className="text-muted-foreground">Customer</span>
        <span
          className="text-foreground font-medium text-right truncate"
          title={order.customerName || principalStr}
        >
          {order.customerName || shortCustomer}
        </span>
        <span className="text-muted-foreground">Quantity</span>
        <span className="text-foreground font-semibold text-right">
          {order.quantity.toString()} units
        </span>
        <span className="text-muted-foreground">Delivery</span>
        <span className="text-foreground text-right">
          {formatDate(order.deliveryDate)}
        </span>
        {(order.status === OrderStatus.completed ||
          order.status === OrderStatus.shipped) &&
          order.productionHours !== undefined &&
          order.productionHours > 0 && (
            <>
              <span className="text-muted-foreground">Prod. Time</span>
              <span className="text-foreground text-right">
                {order.productionHours.toString()} hrs
              </span>
            </>
          )}
      </div>

      {/* Status badge + chat */}
      <div className="flex items-center gap-2">
        <Badge
          className={`text-xs border ${config.color} flex-1 justify-center py-0.5`}
          variant="outline"
        >
          {config.label}
        </Badge>
        <button
          type="button"
          onClick={() => onOpenChat(order.id)}
          className="p-1 rounded-md hover:bg-white/10 transition-colors"
          aria-label="Open chat"
          data-ocid={`order.chat_button.${index + 1}`}
        >
          <MessageCircle className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
}

function PipelineColumn({
  status,
  orders,
  onOpenChat,
}: {
  status: OrderStatus;
  orders: Order[];
  onOpenChat: (id: bigint) => void;
}) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <div
      className="flex flex-col min-w-[240px] flex-1"
      data-ocid={`pipeline.${status}.section`}
    >
      {/* Column header */}
      <div
        className={`flex items-center gap-2 px-3 py-2.5 rounded-t-lg border-t border-l border-r ${config.bg} mb-0`}
      >
        <Icon className={`w-4 h-4 shrink-0 ${config.header}`} />
        <span className={`font-bold text-sm tracking-tight ${config.header}`}>
          {config.label}
        </span>
        <span
          className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full border ${config.color}`}
        >
          {orders.length}
        </span>
      </div>

      {/* Divider bar */}
      <div
        className={`h-0.5 ${config.header.replace("text-", "bg-")} opacity-40 mb-2`}
      />

      {/* Cards */}
      <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-300px)] pr-1">
        {orders.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center h-24 text-xs text-muted-foreground border border-dashed border-border rounded-lg gap-1.5"
            data-ocid={`pipeline.${status}.empty_state`}
          >
            <Icon className={`w-5 h-5 opacity-30 ${config.header}`} />
            <span>No orders</span>
          </div>
        ) : (
          orders.map((o, i) => (
            <OrderCard
              key={o.id.toString()}
              order={o}
              index={i}
              onOpenChat={onOpenChat}
            />
          ))
        )}
      </div>
    </div>
  );
}

function ChatPanel({
  orderId,
  onClose,
}: {
  orderId: bigint;
  onClose: () => void;
}) {
  const { data: messages, isLoading } = useOrderChat(orderId);
  const { data: users } = useUsers();
  const addMessage = useAddChatMessage();
  const [text, setText] = useState("");

  const handleSend = () => {
    if (!text.trim()) return;
    addMessage.mutate(
      { orderId, message: text.trim() },
      {
        onSuccess: () => setText(""),
      },
    );
  };

  const getAuthorName = (principal: Principal): string => {
    const principalStr = principal.toString();
    const found = users?.find((u) => u.principal.toString() === principalStr);
    if (found?.displayName) return found.displayName;
    return principalStr.length > 12
      ? `${principalStr.slice(0, 5)}…${principalStr.slice(-4)}`
      : principalStr;
  };

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-[360px] sm:w-[400px] flex flex-col">
        <SheetHeader>
          <SheetTitle className="text-sm font-display">
            Order Chat #{orderId.toString()}
          </SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto space-y-3 py-4">
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-10 w-2/3" />
              <Skeleton className="h-10 w-3/4" />
            </div>
          ) : messages && messages.length > 0 ? (
            messages.map((m, i) => {
              const authorName = getAuthorName(m.author);
              return (
                <div
                  key={`${m.id.toString()}-${i}`}
                  className="rounded-lg border border-border bg-card p-3 space-y-1"
                  data-ocid={`chat.message.${i + 1}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-muted-foreground">
                      {authorName}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {formatDate(m.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-foreground leading-relaxed">
                    {m.content}
                  </p>
                </div>
              );
            })
          ) : (
            <div
              className="flex flex-col items-center justify-center h-32 text-xs text-muted-foreground gap-2"
              data-ocid="chat.empty_state"
            >
              <MessageCircle className="w-6 h-6 opacity-30" />
              <span>No messages yet</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 pt-2 border-t border-border">
          <Input
            placeholder="Type a message…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            className="text-xs"
            data-ocid="chat.input"
          />
          <Button
            size="icon"
            variant="ghost"
            onClick={handleSend}
            disabled={!text.trim() || addMessage.isPending}
            data-ocid="chat.send_button"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function DashboardPage() {
  const { data: orders, isLoading } = useOrders();
  const [selectedOrderId, setSelectedOrderId] = useState<bigint | null>(null);

  const grouped: Record<OrderStatus, Order[]> = {
    [OrderStatus.pending]: [],
    [OrderStatus.inProduction]: [],
    [OrderStatus.completed]: [],
    [OrderStatus.shipped]: [],
  };

  if (orders) {
    for (const order of orders) {
      grouped[order.status].push(order);
    }
  }

  // Compute summary stats
  const totalOrders = orders?.length ?? 0;
  const inProductionCount = grouped[OrderStatus.inProduction].length;
  const shippedCount = grouped[OrderStatus.shipped].length;
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const completedToday = grouped[OrderStatus.completed].filter(
    (o) => Number(o.updatedAt) / 1_000_000 >= todayStart.getTime(),
  ).length;

  const SUMMARY_STATS = [
    {
      label: "Total Orders",
      value: totalOrders,
      icon: ShoppingCart,
      color: "text-foreground",
      bg: "bg-card border-border",
    },
    {
      label: "In Production",
      value: inProductionCount,
      icon: Factory,
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/20",
    },
    {
      label: "Completed Today",
      value: completedToday,
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/20",
    },
    {
      label: "Shipped",
      value: shippedCount,
      icon: Truck,
      color: "text-orange-400",
      bg: "bg-orange-500/10 border-orange-500/20",
    },
  ];

  return (
    <Layout>
      <div className="p-6 space-y-5">
        {/* Page header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">
              Order Pipeline
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {isLoading
                ? "Loading orders…"
                : `${totalOrders} total orders · Auto-refreshes every 30s`}
            </p>
          </div>
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-border text-muted-foreground bg-card"
            data-ocid="pipeline.refresh_indicator"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live
          </div>
        </div>

        {/* Summary stats row */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-3"
          data-ocid="summary.section"
        >
          {SUMMARY_STATS.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card
                key={stat.label}
                className={`border ${stat.bg}`}
                data-ocid={`summary.${stat.label.toLowerCase().replace(/\s+/g, "_")}.card`}
              >
                <CardContent className="px-4 py-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {stat.label}
                    </span>
                    <Icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  {isLoading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <span
                      className={`text-3xl font-bold font-display ${stat.color}`}
                    >
                      {stat.value}
                    </span>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Kanban pipeline */}
        {isLoading ? (
          <div
            className="flex gap-4 overflow-x-auto pb-4"
            data-ocid="pipeline.loading_state"
          >
            {PIPELINE_COLUMNS.map((s) => (
              <div
                key={s}
                className="flex flex-col min-w-[240px] flex-1 space-y-2"
              >
                <Skeleton className="h-11 rounded-lg" />
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-28 rounded-lg" />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div
            className="flex gap-4 overflow-x-auto pb-4"
            data-ocid="pipeline.section"
          >
            {PIPELINE_COLUMNS.map((s) => (
              <PipelineColumn
                key={s}
                status={s}
                orders={grouped[s] ?? []}
                onOpenChat={setSelectedOrderId}
              />
            ))}
          </div>
        )}
      </div>

      {selectedOrderId !== null && (
        <ChatPanel
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
        />
      )}
    </Layout>
  );
}
