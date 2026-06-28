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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  useAllClaims,
  useFileClaim,
  useRegisterWarranty,
  useUpdateClaim,
  useUser,
  useWarranties,
} from "@/hooks/use-backend";
import { ClaimStatus, Role, WarrantyStatus } from "@/types";
import type { WarrantyClaim, WarrantyRecord } from "@/types";
import { format } from "date-fns";
import { Plus, Search, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

function warrantyStatusBadge(status: WarrantyStatus) {
  const map: Record<WarrantyStatus, { label: string; className: string }> = {
    [WarrantyStatus.active]: {
      label: "Active",
      className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    },
    [WarrantyStatus.expired]: {
      label: "Expired",
      className: "bg-muted text-muted-foreground border-border",
    },
    [WarrantyStatus.claimed]: {
      label: "Claimed",
      className: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    },
    [WarrantyStatus.resolved]: {
      label: "Resolved",
      className: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    },
  };
  const { label, className } = map[status] ?? {
    label: String(status),
    className: "",
  };
  return (
    <Badge variant="outline" className={className}>
      {label}
    </Badge>
  );
}

function claimStatusBadge(status: ClaimStatus) {
  const map: Record<ClaimStatus, { label: string; className: string }> = {
    [ClaimStatus.open]: {
      label: "Open",
      className: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    },
    [ClaimStatus.inProgress]: {
      label: "In Progress",
      className: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    },
    [ClaimStatus.resolved]: {
      label: "Resolved",
      className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    },
    [ClaimStatus.rejected]: {
      label: "Rejected",
      className: "bg-destructive/15 text-destructive border-destructive/30",
    },
  };
  const { label, className } = map[status] ?? {
    label: String(status),
    className: "",
  };
  return (
    <Badge variant="outline" className={className}>
      {label}
    </Badge>
  );
}

function fmtDate(ts: bigint) {
  return format(new Date(Number(ts)), "dd MMM yyyy");
}

// ─── Register Warranty Dialog ────────────────────────────────────────────────

function RegisterWarrantyDialog({
  open,
  onClose,
}: { open: boolean; onClose: () => void }) {
  const register = useRegisterWarranty();
  const [form, setForm] = useState({
    serialId: "",
    batteryModel: "",
    purchaseDate: "",
    dealerName: "",
    warrantyMonths: "12",
  });

  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const date = new Date(form.purchaseDate);
    if (Number.isNaN(date.getTime())) {
      toast.error("Invalid purchase date");
      return;
    }
    try {
      await register.mutateAsync({
        serialId: form.serialId.trim(),
        batteryModel: form.batteryModel.trim(),
        purchaseDate: BigInt(date.getTime()),
        dealerName: form.dealerName.trim(),
        warrantyMonths: BigInt(form.warrantyMonths),
      });
      toast.success("Warranty registered");
      onClose();
    } catch {
      toast.error("Failed to register warranty");
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="sm:max-w-md"
        data-ocid="warranty.register_dialog"
      >
        <DialogHeader>
          <DialogTitle>Register New Warranty</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="w-serial">Serial Number</Label>
            <Input
              id="w-serial"
              value={form.serialId}
              onChange={(e) => set("serialId", e.target.value)}
              placeholder="e.g. BB-48V-00123"
              required
              data-ocid="warranty.serial_input"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="w-model">Battery Model</Label>
            <Input
              id="w-model"
              value={form.batteryModel}
              onChange={(e) => set("batteryModel", e.target.value)}
              placeholder="e.g. 48V30AH"
              required
              data-ocid="warranty.model_input"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="w-dealer">Dealer / Customer</Label>
            <Input
              id="w-dealer"
              value={form.dealerName}
              onChange={(e) => set("dealerName", e.target.value)}
              placeholder="Dealer or customer name"
              required
              data-ocid="warranty.dealer_input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="w-date">Purchase Date</Label>
              <Input
                id="w-date"
                type="date"
                value={form.purchaseDate}
                onChange={(e) => set("purchaseDate", e.target.value)}
                required
                data-ocid="warranty.purchase_date_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="w-months">Warranty (months)</Label>
              <Input
                id="w-months"
                type="number"
                min="1"
                max="120"
                value={form.warrantyMonths}
                onChange={(e) => set("warrantyMonths", e.target.value)}
                required
                data-ocid="warranty.months_input"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="warranty.register_cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={register.isPending}
              data-ocid="warranty.register_submit_button"
            >
              {register.isPending ? "Registering…" : "Register"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Warranty Row Detail ──────────────────────────────────────────────────────

function WarrantyDetail({ warranty }: { warranty: WarrantyRecord }) {
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(warranty.serialId)}`;

  return (
    <div className="flex flex-col sm:flex-row gap-6 p-4 bg-muted/30 rounded-lg border border-border">
      <div className="flex-1 space-y-2 text-sm">
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
          <span className="text-muted-foreground">Serial ID</span>
          <span className="font-mono font-medium text-foreground">
            {warranty.serialId}
          </span>
          <span className="text-muted-foreground">Battery Model</span>
          <span className="text-foreground">{warranty.batteryModel}</span>
          <span className="text-muted-foreground">Dealer</span>
          <span className="text-foreground">{warranty.dealerName}</span>
          <span className="text-muted-foreground">Purchase Date</span>
          <span className="text-foreground">
            {fmtDate(warranty.purchaseDate)}
          </span>
          <span className="text-muted-foreground">Warranty</span>
          <span className="text-foreground">
            {Number(warranty.warrantyMonths)} months
          </span>
          <span className="text-muted-foreground">Registered</span>
          <span className="text-foreground">
            {fmtDate(warranty.registeredAt)}
          </span>
          <span className="text-muted-foreground">Status</span>
          <span>{warrantyStatusBadge(warranty.status)}</span>
        </div>
      </div>
      <div className="flex flex-col items-center gap-2 shrink-0">
        <p className="text-xs text-muted-foreground">
          Scan to look up warranty
        </p>
        <img
          src={qrUrl}
          alt={`QR code for serial ${warranty.serialId}`}
          width={140}
          height={140}
          className="rounded-md border border-border bg-white p-1"
          data-ocid="warranty.qr_code"
        />
        <p className="text-xs font-mono text-muted-foreground">
          {warranty.serialId}
        </p>
      </div>
    </div>
  );
}

// ─── File Claim Dialog ────────────────────────────────────────────────────────

function FileClaimDialog({
  warrantyId,
  open,
  onClose,
}: { warrantyId: bigint; open: boolean; onClose: () => void }) {
  const fileClaim = useFileClaim();
  const [issue, setIssue] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await fileClaim.mutateAsync({
        warrantyId,
        issueDescription: issue.trim(),
      });
      toast.success("Claim filed");
      onClose();
    } catch {
      toast.error("Failed to file claim");
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md" data-ocid="warranty.claim_dialog">
        <DialogHeader>
          <DialogTitle>File a Claim</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="claim-issue">Issue Description</Label>
            <Textarea
              id="claim-issue"
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              placeholder="Describe the issue…"
              rows={4}
              required
              data-ocid="warranty.claim_issue_textarea"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="warranty.claim_cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={fileClaim.isPending}
              data-ocid="warranty.claim_submit_button"
            >
              {fileClaim.isPending ? "Filing…" : "File Claim"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Update Claim Dialog (Admin / Production) ────────────────────────────────

function UpdateClaimDialog({
  claim,
  open,
  onClose,
}: { claim: WarrantyClaim; open: boolean; onClose: () => void }) {
  const updateClaim = useUpdateClaim();
  const [status, setStatus] = useState<ClaimStatus>(claim.status);
  const [notes, setNotes] = useState(claim.resolutionNotes ?? "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updateClaim.mutateAsync({
        claimId: claim.id,
        status,
        resolutionNotes: notes.trim() || undefined,
      });
      toast.success("Claim updated");
      onClose();
    } catch {
      toast.error("Failed to update claim");
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="sm:max-w-md"
        data-ocid="warranty.update_claim_dialog"
      >
        <DialogHeader>
          <DialogTitle>Update Claim #{claim.id.toString()}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label>Issue</Label>
            <p className="text-sm text-muted-foreground rounded-md border border-border bg-muted/30 px-3 py-2">
              {claim.issueDescription}
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="claim-status">Status</Label>
            <Select
              value={status ?? ClaimStatus.open}
              onValueChange={(v) => setStatus(v as ClaimStatus)}
            >
              <SelectTrigger
                id="claim-status"
                data-ocid="warranty.claim_status_select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ClaimStatus.open}>Open</SelectItem>
                <SelectItem value={ClaimStatus.inProgress}>
                  In Progress
                </SelectItem>
                <SelectItem value={ClaimStatus.resolved}>Resolved</SelectItem>
                <SelectItem value={ClaimStatus.rejected}>Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="claim-notes">Resolution Notes</Label>
            <Textarea
              id="claim-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes…"
              rows={3}
              data-ocid="warranty.claim_notes_textarea"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="warranty.update_claim_cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateClaim.isPending}
              data-ocid="warranty.update_claim_submit_button"
            >
              {updateClaim.isPending ? "Saving…" : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function WarrantyPage() {
  const { data: warranties, isLoading: wLoading } = useWarranties();
  const { data: claims, isLoading: cLoading } = useAllClaims();
  const { data: userProfile } = useUser();

  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<bigint | null>(null);
  const [showRegister, setShowRegister] = useState(false);
  const [fileClaimFor, setFileClaimFor] = useState<bigint | null>(null);
  const [updateClaimFor, setUpdateClaimFor] = useState<WarrantyClaim | null>(
    null,
  );

  const canManageClaims =
    userProfile?.role === Role.admin || userProfile?.role === Role.production;

  const filtered = (warranties ?? []).filter((w) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      w.serialId.toLowerCase().includes(q) ||
      w.batteryModel.toLowerCase().includes(q) ||
      w.dealerName.toLowerCase().includes(q)
    );
  });

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-primary" />
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Warranty Management
              </h1>
              <p className="text-muted-foreground text-sm mt-0.5">
                Register, look up and manage battery warranties and claims.
              </p>
            </div>
          </div>
          <Button
            onClick={() => setShowRegister(true)}
            data-ocid="warranty.register_button"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Register New Warranty
          </Button>
        </div>

        <Tabs defaultValue="warranties" data-ocid="warranty.tabs">
          <TabsList>
            <TabsTrigger value="warranties" data-ocid="warranty.warranties_tab">
              Warranties
            </TabsTrigger>
            <TabsTrigger value="claims" data-ocid="warranty.claims_tab">
              Claims
            </TabsTrigger>
          </TabsList>

          {/* ── Warranties Tab ─────────────────────────────────────────────── */}
          <TabsContent value="warranties" className="mt-4 space-y-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Search serial, model, dealer…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
                data-ocid="warranty.search_input"
              />
            </div>

            {wLoading ? (
              <div className="space-y-2" data-ocid="warranty.loading_state">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-md" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div
                className="text-center py-16 text-muted-foreground"
                data-ocid="warranty.empty_state"
              >
                <ShieldCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No warranties found</p>
                <p className="text-sm mt-1">
                  Register a warranty to get started.
                </p>
              </div>
            ) : (
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Serial</TableHead>
                      <TableHead>Battery Model</TableHead>
                      <TableHead>Dealer</TableHead>
                      <TableHead>Purchase Date</TableHead>
                      <TableHead className="text-right">Months</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((w, i) => (
                      <>
                        <TableRow
                          key={w.id.toString()}
                          className="cursor-pointer hover:bg-muted/30 transition-colors"
                          onClick={() =>
                            setExpandedId(expandedId === w.id ? null : w.id)
                          }
                          data-ocid={`warranty.item.${i + 1}`}
                        >
                          <TableCell className="font-mono text-sm">
                            {w.serialId}
                          </TableCell>
                          <TableCell>{w.batteryModel}</TableCell>
                          <TableCell>{w.dealerName}</TableCell>
                          <TableCell>{fmtDate(w.purchaseDate)}</TableCell>
                          <TableCell className="text-right">
                            {Number(w.warrantyMonths)}
                          </TableCell>
                          <TableCell>{warrantyStatusBadge(w.status)}</TableCell>
                        </TableRow>
                        {expandedId === w.id && (
                          <TableRow key={`${w.id.toString()}-detail`}>
                            <TableCell colSpan={6} className="p-0">
                              <div className="px-4 pb-4 pt-2 space-y-3">
                                <WarrantyDetail warranty={w} />
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setFileClaimFor(w.id);
                                    }}
                                    data-ocid={`warranty.file_claim_button.${i + 1}`}
                                  >
                                    File Claim
                                  </Button>
                                </div>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>

          {/* ── Claims Tab ─────────────────────────────────────────────────── */}
          <TabsContent value="claims" className="mt-4">
            {cLoading ? (
              <div
                className="space-y-2"
                data-ocid="warranty.claims_loading_state"
              >
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-md" />
                ))}
              </div>
            ) : !claims || claims.length === 0 ? (
              <div
                className="text-center py-16 text-muted-foreground"
                data-ocid="warranty.claims_empty_state"
              >
                <ShieldCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No claims yet</p>
              </div>
            ) : (
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Claim ID</TableHead>
                      <TableHead>Warranty ID</TableHead>
                      <TableHead>Date Filed</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Issue</TableHead>
                      {canManageClaims && <TableHead />}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {claims.map((c, i) => (
                      <TableRow
                        key={c.id.toString()}
                        data-ocid={`warranty.claim.item.${i + 1}`}
                      >
                        <TableCell className="font-mono text-sm">
                          #{c.id.toString()}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          #{c.warrantyId.toString()}
                        </TableCell>
                        <TableCell>{fmtDate(c.dateFiled)}</TableCell>
                        <TableCell>{claimStatusBadge(c.status)}</TableCell>
                        <TableCell className="max-w-xs truncate text-sm text-muted-foreground">
                          {c.issueDescription}
                        </TableCell>
                        {canManageClaims && (
                          <TableCell>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setUpdateClaimFor(c)}
                              data-ocid={`warranty.update_claim_button.${i + 1}`}
                            >
                              Update
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Dialogs */}
      <RegisterWarrantyDialog
        open={showRegister}
        onClose={() => setShowRegister(false)}
      />
      {fileClaimFor !== null && (
        <FileClaimDialog
          warrantyId={fileClaimFor}
          open={true}
          onClose={() => setFileClaimFor(null)}
        />
      )}
      {updateClaimFor !== null && (
        <UpdateClaimDialog
          claim={updateClaimFor}
          open={true}
          onClose={() => setUpdateClaimFor(null)}
        />
      )}
    </Layout>
  );
}
