import Layout from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useAdjustInventory,
  useCreateInventoryBatch,
  useCreateSupplier,
  useLowStockAlerts,
  useSearchInventory,
  useSuppliers,
} from "@/hooks/use-backend";
import { InventoryItemType } from "@/types";
import type { InventoryBatch, Supplier } from "@/types";
import { useState } from "react";
import { toast } from "sonner";

const ITEM_TYPE_LABELS: Record<InventoryItemType, string> = {
  [InventoryItemType.cells]: "Cells",
  [InventoryItemType.bms]: "BMS",
  [InventoryItemType.nickelStrips]: "Nickel Strips",
  [InventoryItemType.chargers]: "Chargers",
  [InventoryItemType.casings]: "Casings",
  [InventoryItemType.connectors]: "Connectors",
  [InventoryItemType.wireStock]: "Wire Stock",
};

function AddBatchDialog({
  open,
  onClose,
}: { open: boolean; onClose: () => void }) {
  const createBatch = useCreateInventoryBatch();
  const [itemType, setItemType] = useState<InventoryItemType | "">("");
  const [batchNumber, setBatchNumber] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reorderLevel, setReorderLevel] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [unitCost, setUnitCost] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");

  function reset() {
    setItemType("");
    setBatchNumber("");
    setQuantity("");
    setReorderLevel("");
    setSupplierName("");
    setUnitCost("");
    setPurchaseDate("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!itemType) return;
    try {
      await createBatch.mutateAsync({
        itemType,
        batchNumber,
        quantity: BigInt(quantity),
        reorderLevel: BigInt(reorderLevel),
        supplierName,
        unitCost: Number.parseFloat(unitCost),
        purchaseDate: BigInt(new Date(purchaseDate).getTime()),
      });
      toast.success("Inventory batch added");
      reset();
      onClose();
    } catch {
      toast.error("Failed to add batch");
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Inventory Batch</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label>Item Type</Label>
            <Select
              value={itemType}
              onValueChange={(v) => setItemType(v as InventoryItemType)}
              required
            >
              <SelectTrigger data-ocid="inventory.item_type.select">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(InventoryItemType).map((t) => (
                  <SelectItem key={t} value={t}>
                    {ITEM_TYPE_LABELS[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Batch Number</Label>
            <Input
              data-ocid="inventory.batch_number.input"
              value={batchNumber}
              onChange={(e) => setBatchNumber(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Quantity</Label>
              <Input
                data-ocid="inventory.quantity.input"
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Reorder Level</Label>
              <Input
                data-ocid="inventory.reorder_level.input"
                type="number"
                min="0"
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Supplier Name</Label>
            <Input
              data-ocid="inventory.supplier_name.input"
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Unit Cost (₹)</Label>
              <Input
                data-ocid="inventory.unit_cost.input"
                type="number"
                min="0"
                step="0.01"
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Purchase Date</Label>
              <Input
                data-ocid="inventory.purchase_date.input"
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                onClose();
              }}
              data-ocid="inventory.add_batch.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createBatch.isPending}
              data-ocid="inventory.add_batch.submit_button"
            >
              {createBatch.isPending ? "Adding…" : "Add Batch"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AdjustDialog({
  batch,
  onClose,
}: { batch: InventoryBatch | null; onClose: () => void }) {
  const adjust = useAdjustInventory();
  const [delta, setDelta] = useState("");
  const [reason, setReason] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!batch) return;
    try {
      await adjust.mutateAsync({
        batchId: batch.id,
        delta: BigInt(delta),
        reason,
      });
      toast.success("Inventory adjusted");
      setDelta("");
      setReason("");
      onClose();
    } catch {
      toast.error("Failed to adjust inventory");
    }
  }

  return (
    <Dialog open={!!batch} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Adjust — {batch ? ITEM_TYPE_LABELS[batch.itemType] : ""} (
            {batch?.batchNumber})
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label>Delta (positive = add, negative = remove)</Label>
            <Input
              data-ocid="inventory.adjust.delta.input"
              type="number"
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <Label>Reason</Label>
            <Input
              data-ocid="inventory.adjust.reason.input"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="inventory.adjust.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={adjust.isPending}
              data-ocid="inventory.adjust.submit_button"
            >
              {adjust.isPending ? "Saving…" : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddSupplierDialog({
  open,
  onClose,
}: { open: boolean; onClose: () => void }) {
  const createSupplier = useCreateSupplier();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [leadTime, setLeadTime] = useState("");

  function reset() {
    setName("");
    setContact("");
    setLeadTime("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createSupplier.mutateAsync({
        name,
        contact,
        leadTimeDays: BigInt(leadTime),
      });
      toast.success("Supplier added");
      reset();
      onClose();
    } catch {
      toast.error("Failed to add supplier");
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Supplier</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label>Name</Label>
            <Input
              data-ocid="suppliers.name.input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <Label>Contact</Label>
            <Input
              data-ocid="suppliers.contact.input"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <Label>Lead Time (days)</Label>
            <Input
              data-ocid="suppliers.lead_time.input"
              type="number"
              min="0"
              value={leadTime}
              onChange={(e) => setLeadTime(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                onClose();
              }}
              data-ocid="suppliers.add.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createSupplier.isPending}
              data-ocid="suppliers.add.submit_button"
            >
              {createSupplier.isPending ? "Adding…" : "Add Supplier"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function InventoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("__all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data: batches = [], isLoading: batchesLoading } = useSearchInventory(
    searchQuery,
    statusFilter,
    startDate,
    endDate,
  );
  const { data: suppliers = [], isLoading: suppliersLoading } = useSuppliers();
  const { data: alertsData } = useLowStockAlerts();
  const alerts = alertsData?.alerts ?? [];
  const [showAddBatch, setShowAddBatch] = useState(false);
  const [adjustBatch, setAdjustBatch] = useState<InventoryBatch | null>(null);
  const [showAddSupplier, setShowAddSupplier] = useState(false);

  function clearFilters() {
    setSearchQuery("");
    setStatusFilter("");
    setStartDate("");
    setEndDate("");
  }

  return (
    <Layout>
      <div className="p-6" data-ocid="inventory.page">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Inventory</h1>
          <p className="text-muted-foreground mt-1">
            Track stock levels, batches and suppliers.
          </p>
        </div>

        {alerts.length > 0 && (
          <div
            className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 p-4"
            data-ocid="inventory.low_stock_alerts"
          >
            <h2 className="text-sm font-semibold text-destructive mb-2">
              Low Stock Alerts
            </h2>
            <ul className="space-y-1">
              {alerts.map((alert) => (
                <li
                  key={alert.itemName + alert.alertTime.toString()}
                  className="text-sm text-foreground"
                >
                  {alert.itemName}: {alert.currentQuantity.toString()} left
                  (threshold {alert.threshold.toString()}) — {alert.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        <Tabs defaultValue="inventory" data-ocid="inventory.tabs">
          <TabsList>
            <TabsTrigger value="inventory" data-ocid="inventory.tab">
              Inventory
            </TabsTrigger>
            <TabsTrigger value="suppliers" data-ocid="suppliers.tab">
              Suppliers
            </TabsTrigger>
          </TabsList>

          <TabsContent value="inventory" className="mt-4">
            <div className="flex flex-col gap-3 mb-4">
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex-1 min-w-[200px]">
                  <Input
                    placeholder="Search by part name or supplier..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    data-ocid="inventory.search_input"
                  />
                </div>
                <div className="w-40">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger data-ocid="inventory.status_filter.select">
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all">All</SelectItem>
                      <SelectItem value="In Stock">In Stock</SelectItem>
                      <SelectItem value="Low Stock">Low Stock</SelectItem>
                      <SelectItem value="Out of Stock">Out of Stock</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-40">
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    data-ocid="inventory.start_date.input"
                  />
                </div>
                <div className="w-40">
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    data-ocid="inventory.end_date.input"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  data-ocid="inventory.clear_filters.button"
                >
                  Clear Filters
                </Button>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground">
                  {batches.length} batch{batches.length !== 1 ? "es" : ""}
                </p>
                <Button
                  onClick={() => setShowAddBatch(true)}
                  data-ocid="inventory.add_batch.open_modal_button"
                >
                  Add Batch
                </Button>
              </div>
            </div>

            {batchesLoading ? (
              <div className="space-y-2" data-ocid="inventory.loading_state">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : batches.length === 0 ? (
              <div
                className="text-center py-12 text-muted-foreground"
                data-ocid="inventory.empty_state"
              >
                No inventory batches yet. Add the first one.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-md border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">
                        Item Type
                      </th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">
                        Batch #
                      </th>
                      <th className="text-right px-4 py-3 font-medium text-muted-foreground">
                        Quantity
                      </th>
                      <th className="text-right px-4 py-3 font-medium text-muted-foreground">
                        Reorder Level
                      </th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">
                        Supplier
                      </th>
                      <th className="text-right px-4 py-3 font-medium text-muted-foreground">
                        Unit Cost
                      </th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">
                        Purchase Date
                      </th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {batches.map((batch, idx) => {
                      const isLow = batch.quantity <= batch.reorderLevel;
                      return (
                        <tr
                          key={batch.id.toString()}
                          className={`border-t border-border ${
                            isLow ? "bg-destructive/5" : ""
                          }`}
                          data-ocid={`inventory.item.${idx + 1}`}
                        >
                          <td className="px-4 py-3 font-medium">
                            <div className="flex items-center gap-2">
                              {ITEM_TYPE_LABELS[batch.itemType]}
                              {isLow && (
                                <Badge
                                  variant="destructive"
                                  className="text-xs"
                                  data-ocid={`inventory.low_stock.${idx + 1}`}
                                >
                                  Low Stock
                                </Badge>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {batch.batchNumber}
                          </td>
                          <td className="px-4 py-3 text-right font-mono">
                            {batch.quantity.toString()}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-muted-foreground">
                            {batch.reorderLevel.toString()}
                          </td>
                          <td className="px-4 py-3">{batch.supplierName}</td>
                          <td className="px-4 py-3 text-right font-mono">
                            ₹{batch.unitCost.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {new Date(
                              Number(batch.purchaseDate),
                            ).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setAdjustBatch(batch)}
                              data-ocid={`inventory.adjust_button.${idx + 1}`}
                            >
                              Adjust
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </TabsContent>

          <TabsContent value="suppliers" className="mt-4">
            <div className="flex justify-between items-center mb-4">
              <p className="text-sm text-muted-foreground">
                {suppliers.length} supplier{suppliers.length !== 1 ? "s" : ""}
              </p>
              <Button
                onClick={() => setShowAddSupplier(true)}
                data-ocid="suppliers.add.open_modal_button"
              >
                Add Supplier
              </Button>
            </div>

            {suppliersLoading ? (
              <div className="space-y-2" data-ocid="suppliers.loading_state">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : suppliers.length === 0 ? (
              <div
                className="text-center py-12 text-muted-foreground"
                data-ocid="suppliers.empty_state"
              >
                No suppliers yet. Add the first one.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-md border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">
                        Name
                      </th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">
                        Contact
                      </th>
                      <th className="text-right px-4 py-3 font-medium text-muted-foreground">
                        Lead Time (days)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {suppliers.map((supplier: Supplier, idx: number) => (
                      <tr
                        key={supplier.id.toString()}
                        className="border-t border-border"
                        data-ocid={`suppliers.item.${idx + 1}`}
                      >
                        <td className="px-4 py-3 font-medium">
                          {supplier.name}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {supplier.contact}
                        </td>
                        <td className="px-4 py-3 text-right font-mono">
                          {supplier.leadTimeDays.toString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <AddBatchDialog
        open={showAddBatch}
        onClose={() => setShowAddBatch(false)}
      />
      <AdjustDialog batch={adjustBatch} onClose={() => setAdjustBatch(null)} />
      <AddSupplierDialog
        open={showAddSupplier}
        onClose={() => setShowAddSupplier(false)}
      />
    </Layout>
  );
}
