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
import { Textarea } from "@/components/ui/textarea";
import { useOrders } from "@/hooks/use-backend";
import {
  useBatteryUnitsByOrder,
  useCreateBatteryUnit,
  useMarkStageComplete,
} from "@/hooks/use-backend";
import { useUser } from "@/hooks/use-backend";
import { OrderStatus, Role, StageKey } from "@/types";
import type { BatteryUnit, StageEntry } from "@/types";
import { useState } from "react";
import { toast } from "sonner";

const STAGES: { key: StageKey; label: string }[] = [
  { key: StageKey.cellIssue, label: "Cell Issue" },
  { key: StageKey.bmsFitting, label: "BMS Fitting" },
  { key: StageKey.spotWelding, label: "Spot Welding" },
  { key: StageKey.assembly, label: "Assembly" },
  { key: StageKey.testing, label: "Testing" },
  { key: StageKey.qcApproval, label: "QC Approval" },
  { key: StageKey.packing, label: "Packing" },
];

function formatTime(ts?: bigint): string {
  if (!ts) return "";
  return new Date(Number(ts) / 1_000_000).toLocaleString();
}

function shortPrincipal(p?: { toString(): string }): string {
  if (!p) return "";
  const s = p.toString();
  return s.length > 12 ? `${s.slice(0, 6)}…${s.slice(-4)}` : s;
}

interface StageDialogProps {
  unit: BatteryUnit;
  stage: StageKey;
  stageLabel: string;
  onClose: () => void;
}

function StageDialog({ unit, stage, stageLabel, onClose }: StageDialogProps) {
  const [notes, setNotes] = useState("");
  const markStage = useMarkStageComplete();

  function handleConfirm() {
    markStage.mutate(
      { serialId: unit.serialId, stage, notes: notes || undefined },
      {
        onSuccess: () => {
          toast.success(`${stageLabel} marked complete`);
          onClose();
        },
        onError: () => toast.error("Failed to mark stage complete"),
      },
    );
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent data-ocid="stage.dialog">
        <DialogHeader>
          <DialogTitle>Mark {stageLabel} Complete</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Serial:{" "}
            <span className="font-mono font-medium text-foreground">
              {unit.serialId}
            </span>
          </p>
          <div className="space-y-1">
            <Label htmlFor="stage-notes">Notes (optional)</Label>
            <Textarea
              id="stage-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this stage…"
              rows={3}
              data-ocid="stage.textarea"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            type="button"
            onClick={onClose}
            data-ocid="stage.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={markStage.isPending}
            data-ocid="stage.confirm_button"
          >
            {markStage.isPending ? "Saving…" : "Mark Complete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface UnitRowProps {
  unit: BatteryUnit;
  index: number;
  canEdit: boolean;
}

function UnitRow({ unit, index, canEdit }: UnitRowProps) {
  const [activeStage, setActiveStage] = useState<{
    key: StageKey;
    label: string;
  } | null>(null);

  const completedMap = new Map<StageKey, StageEntry>();
  for (const entry of unit.stages) {
    completedMap.set(entry.stage, entry);
  }

  return (
    <div
      className="border border-border rounded-lg p-4 bg-card space-y-3"
      data-ocid={`serial.item.${index}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="font-mono text-sm font-semibold text-foreground">
            {unit.serialId}
          </span>
          <span className="ml-3 text-xs text-muted-foreground">
            {unit.batteryModel}
          </span>
        </div>
        <Badge variant="outline" className="text-xs">
          {unit.stages.length}/7 stages
        </Badge>
      </div>

      <div className="flex flex-wrap gap-2">
        {STAGES.map((s) => {
          const entry = completedMap.get(s.key);
          const done = !!entry;
          return (
            <div key={s.key} className="flex flex-col items-center gap-1">
              <button
                type="button"
                disabled={done || !canEdit}
                onClick={() => canEdit && !done && setActiveStage(s)}
                data-ocid={`stage.badge.${s.key}`}
                className={[
                  "px-2 py-1 rounded text-xs font-medium transition-colors",
                  done
                    ? "bg-green-600/15 text-green-700 dark:text-green-400 border border-green-500/30 cursor-default"
                    : canEdit
                      ? "bg-muted text-muted-foreground border border-border hover:bg-accent hover:text-accent-foreground cursor-pointer"
                      : "bg-muted text-muted-foreground border border-border cursor-default",
                ].join(" ")}
              >
                {s.label}
              </button>
              {done && (
                <span className="text-[10px] text-muted-foreground text-center leading-tight max-w-[80px]">
                  {shortPrincipal(entry?.completedBy)}
                  {entry?.completedAt && (
                    <>
                      <br />
                      {formatTime(entry.completedAt)}
                    </>
                  )}
                  {entry?.notes && (
                    <span
                      className="block italic truncate max-w-[80px]"
                      title={entry.notes}
                    >
                      {entry.notes}
                    </span>
                  )}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {activeStage && (
        <StageDialog
          unit={unit}
          stage={activeStage.key}
          stageLabel={activeStage.label}
          onClose={() => setActiveStage(null)}
        />
      )}
    </div>
  );
}

export default function SerialsPage() {
  const [selectedOrderId, setSelectedOrderId] = useState<string>("__none");
  const [newSerial, setNewSerial] = useState("");
  const [newModel, setNewModel] = useState("");

  const { data: user } = useUser();
  const { data: orders = [], isLoading: ordersLoading } = useOrders();
  const isProduction =
    user?.role === Role.production || user?.role === Role.admin;

  const productionOrders = orders.filter(
    (o) => o.status === OrderStatus.inProduction,
  );

  const orderId = selectedOrderId ? BigInt(selectedOrderId) : null;
  const { data: units = [], isLoading: unitsLoading } = useBatteryUnitsByOrder(
    orderId ?? BigInt(0),
  );

  const createUnit = useCreateBatteryUnit();

  function handleAddUnit(e: React.FormEvent) {
    e.preventDefault();
    if (!orderId || !newSerial.trim() || !newModel.trim()) return;
    createUnit.mutate(
      { serialId: newSerial.trim(), orderId, batteryModel: newModel.trim() },
      {
        onSuccess: () => {
          toast.success("Battery unit added");
          setNewSerial("");
          setNewModel("");
        },
        onError: () =>
          toast.error("Failed to add unit — serial may already exist"),
      },
    );
  }

  return (
    <Layout>
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Serial Numbers</h1>
          <p className="text-muted-foreground mt-1">
            Track individual battery units through production stages.
          </p>
        </div>

        {/* Order selector */}
        <div className="space-y-1">
          <Label htmlFor="order-select">Select Order (In Production)</Label>
          {ordersLoading ? (
            <Skeleton className="h-9 w-64" />
          ) : (
            <Select
              value={selectedOrderId || "__none"}
              onValueChange={(val) => {
                if (val === "__none") {
                  setSelectedOrderId("__none");
                  return;
                }
                setSelectedOrderId(val);
              }}
            >
              <SelectTrigger
                id="order-select"
                className="w-64"
                data-ocid="serials.order_select"
              >
                <SelectValue placeholder="Choose an order…" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none" disabled>
                  Choose an order…
                </SelectItem>
                {productionOrders.length === 0 && (
                  <SelectItem value="__none" disabled>
                    No orders in production
                  </SelectItem>
                )}
                {productionOrders.map((o) => (
                  <SelectItem key={o.id.toString()} value={o.id.toString()}>
                    #{o.id.toString()} — {o.customerName} ({o.batteryType})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Units list */}
        {orderId && (
          <>
            {unitsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : units.length === 0 ? (
              <div
                className="border border-dashed border-border rounded-lg p-8 text-center"
                data-ocid="serial.empty_state"
              >
                <p className="text-muted-foreground">
                  No battery units yet for this order.
                </p>
                {isProduction && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Add the first unit below.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {units.map((unit, i) => (
                  <UnitRow
                    key={unit.serialId}
                    unit={unit}
                    index={i + 1}
                    canEdit={isProduction}
                  />
                ))}
              </div>
            )}

            {/* Add unit form — Production only */}
            {isProduction && (
              <form
                onSubmit={handleAddUnit}
                className="border border-border rounded-lg p-4 bg-muted/30 space-y-3"
                data-ocid="serial.add_form"
              >
                <h2 className="text-sm font-semibold text-foreground">
                  Add Battery Unit
                </h2>
                <div className="flex flex-wrap gap-3 items-end">
                  <div className="space-y-1">
                    <Label htmlFor="new-serial">Serial Number</Label>
                    <Input
                      id="new-serial"
                      value={newSerial}
                      onChange={(e) => setNewSerial(e.target.value)}
                      placeholder="e.g. BB-48V-0001"
                      className="w-44"
                      data-ocid="serial.input"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="new-model">Battery Model</Label>
                    <Input
                      id="new-model"
                      value={newModel}
                      onChange={(e) => setNewModel(e.target.value)}
                      placeholder="e.g. 48V30AH"
                      className="w-36"
                      data-ocid="serial.model_input"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={
                      !newSerial.trim() ||
                      !newModel.trim() ||
                      createUnit.isPending
                    }
                    data-ocid="serial.add_button"
                  >
                    {createUnit.isPending ? "Adding…" : "Add Unit"}
                  </Button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
