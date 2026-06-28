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
} from "@/components/ui/alert-dialog";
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
  useBatteryModels,
  useCreateBatteryModel,
  useDeleteBatteryModel,
  useUpdateBatteryModel,
  useUser,
} from "@/hooks/use-backend";
import type { BatteryModel } from "@/types";
import { Role } from "@/types";
import { PackagePlus, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ModelForm {
  name: string;
  basePrice: string;
  gstRate: string;
}

const emptyForm: ModelForm = { name: "", basePrice: "", gstRate: "" };

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(n);
}

export default function CatalogPage() {
  const { data: user } = useUser();
  const { data: models, isLoading } = useBatteryModels();
  const createModel = useCreateBatteryModel();
  const updateModel = useUpdateBatteryModel();
  const deleteModel = useDeleteBatteryModel();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<BatteryModel | null>(null);
  const [form, setForm] = useState<ModelForm>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<BatteryModel | null>(null);

  const canEdit = user?.role === Role.admin || user?.role === Role.sales;

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(m: BatteryModel) {
    setEditing(m);
    setForm({
      name: m.name,
      basePrice: String(m.basePrice),
      gstRate: String(m.gstRate),
    });
    setDialogOpen(true);
  }

  function handleField(field: keyof ModelForm, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSave() {
    const name = form.name.trim();
    const basePrice = Number.parseFloat(form.basePrice);
    const gstRate = Number.parseFloat(form.gstRate);
    if (!name || Number.isNaN(basePrice) || Number.isNaN(gstRate)) {
      toast.error("All fields are required and must be valid numbers.");
      return;
    }
    if (editing) {
      await updateModel.mutateAsync(
        { id: editing.id, name, basePrice, gstRate },
        {
          onSuccess: () => {
            toast.success("Model updated.");
            setDialogOpen(false);
          },
          onError: () => toast.error("Failed to update model."),
        },
      );
    } else {
      await createModel.mutateAsync(
        { name, basePrice, gstRate },
        {
          onSuccess: () => {
            toast.success("Model added.");
            setDialogOpen(false);
          },
          onError: () => toast.error("Failed to add model."),
        },
      );
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await deleteModel.mutateAsync(deleteTarget.id, {
      onSuccess: () => toast.success("Model deleted."),
      onError: () => toast.error("Failed to delete model."),
    });
    setDeleteTarget(null);
  }

  const isSaving = createModel.isPending || updateModel.isPending;

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Battery Catalog
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Manage battery models, base pricing, and GST rates.
            </p>
          </div>
          {canEdit && (
            <Button
              onClick={openAdd}
              data-ocid="catalog.add_button"
              className="gap-2"
            >
              <PackagePlus className="h-4 w-4" />
              Add Model
            </Button>
          )}
        </div>

        {/* Table */}
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="px-4 py-3 text-left font-semibold text-foreground">
                  #
                </th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">
                  Model Name
                </th>
                <th className="px-4 py-3 text-right font-semibold text-foreground">
                  Base Price
                </th>
                <th className="px-4 py-3 text-right font-semibold text-foreground">
                  GST Rate (%)
                </th>
                {canEdit && (
                  <th className="px-4 py-3 text-right font-semibold text-foreground">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {isLoading &&
                ["s1", "s2", "s3", "s4"].map((k) => (
                  <tr key={k} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <Skeleton className="h-4 w-6" />
                    </td>
                    <td className="px-4 py-3">
                      <Skeleton className="h-4 w-36" />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Skeleton className="h-4 w-20 ml-auto" />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Skeleton className="h-4 w-12 ml-auto" />
                    </td>
                    {canEdit && <td className="px-4 py-3" />}
                  </tr>
                ))}
              {!isLoading && (!models || models.length === 0) && (
                <tr>
                  <td
                    colSpan={canEdit ? 5 : 4}
                    className="px-4 py-12 text-center text-muted-foreground"
                    data-ocid="catalog.empty_state"
                  >
                    No battery models yet.
                    {canEdit && ' Click "Add Model" to get started.'}
                  </td>
                </tr>
              )}
              {!isLoading &&
                models?.map((m, idx) => (
                  <tr
                    key={m.id.toString()}
                    className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                    data-ocid={`catalog.item.${idx + 1}`}
                  >
                    <td className="px-4 py-3 text-muted-foreground">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {m.name}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-foreground">
                      {formatCurrency(m.basePrice)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-foreground">
                      {m.gstRate}%
                    </td>
                    {canEdit && (
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => openEdit(m)}
                            data-ocid={`catalog.edit_button.${idx + 1}`}
                            className="h-8 w-8 p-0"
                            aria-label="Edit model"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteTarget(m)}
                            data-ocid={`catalog.delete_button.${idx + 1}`}
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            aria-label="Delete model"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-ocid="catalog.dialog">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Battery Model" : "Add Battery Model"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="model-name">Model Name</Label>
              <Input
                id="model-name"
                value={form.name}
                onChange={(e) => handleField("name", e.target.value)}
                placeholder="e.g. 48V30AH"
                data-ocid="catalog.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="base-price">Base Price (₹)</Label>
              <Input
                id="base-price"
                type="number"
                min="0"
                step="0.01"
                value={form.basePrice}
                onChange={(e) => handleField("basePrice", e.target.value)}
                placeholder="e.g. 12500"
                data-ocid="catalog.base_price_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gst-rate">GST Rate (%)</Label>
              <Input
                id="gst-rate"
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={form.gstRate}
                onChange={(e) => handleField("gstRate", e.target.value)}
                placeholder="e.g. 18"
                data-ocid="catalog.gst_rate_input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="catalog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              data-ocid="catalog.submit_button"
            >
              {isSaving ? "Saving…" : editing ? "Save Changes" : "Add Model"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => {
          if (!o) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent data-ocid="catalog.delete_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Battery Model?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <strong>{deleteTarget?.name}</strong>
              . This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="catalog.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              data-ocid="catalog.confirm_button"
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
