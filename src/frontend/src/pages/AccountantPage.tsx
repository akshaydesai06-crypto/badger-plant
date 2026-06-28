import Layout from "@/components/Layout";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  useFinancialSummary,
  useMarkOrderPaid,
  useOrdersForAccountant,
  useUser,
} from "@/hooks/use-backend";
import type { Order } from "@/types";
import { Role } from "@/types";
import { useState } from "react";

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(n);
}

function statusLabel(s: string) {
  const map: Record<string, string> = {
    pending: "Pending",
    inProduction: "In Production",
    completed: "Completed",
    shipped: "Shipped",
  };
  return map[s] ?? s;
}

function statusVariant(
  s: string,
): "default" | "secondary" | "outline" | "destructive" {
  if (s === "shipped") return "default";
  if (s === "completed") return "secondary";
  return "outline";
}

function exportCSV(orders: Order[]) {
  const headers = [
    "Order ID",
    "Dealer/Customer",
    "Battery Model",
    "Qty",
    "Unit Price",
    "GST %",
    "Total Amount",
    "Advance Paid",
    "Balance Due",
    "Status",
  ];
  const rows = orders.map((o) => [
    o.id.toString(),
    `"${o.customerName}"`,
    `"${o.batteryType}"`,
    o.quantity.toString(),
    o.unitPrice.toFixed(2),
    o.gstPercent.toFixed(2),
    o.totalAmount.toFixed(2),
    o.advancePayment.toFixed(2),
    o.balanceDue.toFixed(2),
    statusLabel(String(o.status)),
  ]);
  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `badger-financials-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AccountantPage() {
  const { data: user, isLoading: userLoading } = useUser();
  const { data: summary, isLoading: summaryLoading } = useFinancialSummary();
  const { data: orders, isLoading: ordersLoading } = useOrdersForAccountant();
  const markPaid = useMarkOrderPaid();

  const [payModal, setPayModal] = useState<{ order: Order } | null>(null);
  const [advanceInput, setAdvanceInput] = useState("");

  const isAllowed = user?.role === Role.accountant || user?.role === Role.admin;

  if (userLoading) {
    return (
      <Layout>
        <div className="p-6">
          <Skeleton className="h-8 w-48 mb-4" />
          <Skeleton className="h-4 w-72" />
        </div>
      </Layout>
    );
  }

  if (!isAllowed) {
    return (
      <Layout>
        <div
          className="p-6 flex flex-col items-center justify-center min-h-[40vh]"
          data-ocid="accountant.error_state"
        >
          <p className="text-lg font-semibold text-foreground">
            Access Restricted
          </p>
          <p className="text-muted-foreground mt-1">
            Only Accountants and Admins can view this page.
          </p>
        </div>
      </Layout>
    );
  }

  const summaryCards = [
    {
      label: "Total Revenue",
      value: summary ? fmt(summary.totalRevenue) : "—",
    },
    {
      label: "Total GST Collected",
      value: summary ? fmt(summary.totalGstCollected) : "—",
    },
    {
      label: "Advance Received",
      value: summary ? fmt(summary.totalAdvanceReceived) : "—",
    },
    {
      label: "Balance Due",
      value: summary ? fmt(summary.totalBalanceDue) : "—",
    },
  ];

  const statusCards = [
    {
      label: "Pending",
      count: summary ? Number(summary.ordersByStatus.pending) : 0,
    },
    {
      label: "In Production",
      count: summary ? Number(summary.ordersByStatus.inProduction) : 0,
    },
    {
      label: "Completed",
      count: summary ? Number(summary.ordersByStatus.completed) : 0,
    },
    {
      label: "Shipped",
      count: summary ? Number(summary.ordersByStatus.shipped) : 0,
    },
  ];

  function openPayModal(order: Order) {
    setPayModal({ order });
    setAdvanceInput(String(order.advancePayment));
  }

  async function handleMarkPaid() {
    if (!payModal) return;
    const amt = Number.parseFloat(advanceInput);
    if (Number.isNaN(amt)) return;
    await markPaid.mutateAsync({
      orderId: payModal.order.id,
      advancePayment: amt,
    });
    setPayModal(null);
  }

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Accounts</h1>
            <p className="text-muted-foreground mt-1">
              Financial summary, order payments and GST overview.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => orders && exportCSV(orders)}
            disabled={!orders || orders.length === 0}
            data-ocid="accountant.export_button"
          >
            Export CSV
          </Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryCards.map((c) => (
            <Card key={c.label}>
              <CardHeader className="pb-1">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {c.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {summaryLoading ? (
                  <Skeleton className="h-7 w-28" />
                ) : (
                  <p className="text-xl font-bold text-foreground">{c.value}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statusCards.map((s) => (
            <Card key={s.label}>
              <CardContent className="pt-4 flex items-center gap-3">
                {summaryLoading ? (
                  <Skeleton className="h-7 w-16" />
                ) : (
                  <>
                    <span className="text-2xl font-bold text-foreground">
                      {s.count}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {s.label}
                    </span>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Orders</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {ordersLoading ? (
              <div className="p-4 space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : !orders || orders.length === 0 ? (
              <div
                className="p-8 text-center text-muted-foreground"
                data-ocid="accountant.empty_state"
              >
                No orders found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/40">
                      {[
                        "Order ID",
                        "Dealer/Customer",
                        "Battery Model",
                        "Qty",
                        "Unit Price",
                        "GST %",
                        "Total Amount",
                        "Advance Paid",
                        "Balance Due",
                        "Status",
                        "Action",
                      ].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left font-medium text-muted-foreground whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order, idx) => (
                      <tr
                        key={order.id.toString()}
                        className="border-b hover:bg-muted/20"
                        data-ocid={`accountant.item.${idx + 1}`}
                      >
                        <td className="px-4 py-3 font-mono text-xs">
                          {order.id.toString()}
                        </td>
                        <td className="px-4 py-3 font-medium">
                          {order.customerName}
                        </td>
                        <td className="px-4 py-3">{order.batteryType}</td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {order.quantity.toString()}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {fmt(order.unitPrice)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {order.gstPercent.toFixed(1)}%
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums font-semibold">
                          {fmt(order.totalAmount)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {fmt(order.advancePayment)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {fmt(order.balanceDue)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={statusVariant(String(order.status))}>
                            {statusLabel(String(order.status))}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openPayModal(order)}
                            data-ocid={`accountant.edit_button.${idx + 1}`}
                          >
                            Mark Paid
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={!!payModal}
        onOpenChange={(open) => !open && setPayModal(null)}
      >
        <DialogContent data-ocid="accountant.dialog">
          <DialogHeader>
            <DialogTitle>Mark Order as Paid</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">
              Order{" "}
              <span className="font-mono font-medium">
                {payModal?.order.id.toString()}
              </span>{" "}
              — {payModal?.order.customerName}
            </p>
            <div className="space-y-1">
              <Label htmlFor="advance-input">Advance Payment (₹)</Label>
              <Input
                id="advance-input"
                type="number"
                min={0}
                value={advanceInput}
                onChange={(e) => setAdvanceInput(e.target.value)}
                data-ocid="accountant.input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPayModal(null)}
              data-ocid="accountant.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleMarkPaid}
              disabled={markPaid.isPending}
              data-ocid="accountant.confirm_button"
            >
              {markPaid.isPending ? "Saving…" : "Save Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
