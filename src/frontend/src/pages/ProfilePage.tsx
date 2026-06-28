import { Role } from "@/backend";
import Layout from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useSetDisplayName, useUser } from "@/hooks/use-backend";
import { cn } from "@/lib/utils";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Factory,
  LogOut,
  Save,
  ShoppingCart,
  Truck,
  User,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const ROLE_INFO = [
  {
    role: Role.sales,
    label: "Sales",
    description:
      "Create and manage sales orders, track customer deliveries and order status.",
    icon: ShoppingCart,
    color: "border-blue-500/40 bg-blue-500/10 text-blue-400",
    activeBg: "bg-blue-500/15 border-blue-500/50",
    badge: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  },
  {
    role: Role.production,
    label: "Production",
    description:
      "Manage production floor, advance orders through manufacturing stages.",
    icon: Factory,
    color: "border-amber-500/40 bg-amber-500/10 text-amber-400",
    activeBg: "bg-amber-500/15 border-amber-500/50",
    badge: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  {
    role: Role.dispatch,
    label: "Dispatch",
    description:
      "Handle outgoing shipments, assign carriers and tracking numbers.",
    icon: Truck,
    color: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
    activeBg: "bg-emerald-500/15 border-emerald-500/50",
    badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
];

export default function ProfilePage() {
  const { identity, clear } = useInternetIdentity();
  const { data: userProfile, isLoading } = useUser();
  const setDisplayName = useSetDisplayName();
  const queryClient = useQueryClient();

  const [nameInput, setNameInput] = useState("");

  const currentRole = userProfile?.role ?? null;
  const principalId = identity?.getPrincipal().toString() ?? "";
  const currentDisplayName = userProfile?.displayName ?? null;

  async function handleSaveName() {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      toast.error("Please enter a name");
      return;
    }
    try {
      await setDisplayName.mutateAsync({ displayName: trimmed });
      toast.success("Display name saved");
      setNameInput("");
    } catch {
      toast.error("Failed to save display name");
    }
  }

  function handleLogout() {
    clear();
    queryClient.clear();
  }

  return (
    <Layout>
      <div className="p-6 max-w-2xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {currentDisplayName || "Profile"}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your identity and team role
          </p>
        </div>

        {/* Identity card */}
        <div
          className="bg-card border border-border rounded-xl p-5 space-y-4"
          data-ocid="profile.identity.card"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center">
              <User className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-foreground">
                {currentDisplayName || "Internet Identity"}
              </p>
              {isLoading ? (
                <Skeleton className="h-4 w-48 mt-1" />
              ) : (
                <p
                  className="text-xs text-muted-foreground font-mono break-all"
                  data-ocid="profile.principal.text"
                >
                  {principalId}
                </p>
              )}
            </div>
            {currentRole && (
              <Badge
                className={cn(
                  "text-xs border",
                  ROLE_INFO.find((r) => r.role === currentRole)?.badge,
                )}
                variant="outline"
                data-ocid="profile.current_role.badge"
              >
                {currentRole}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
              data-ocid="profile.logout_button"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </Button>
          </div>
        </div>

        {/* Display Name */}
        <div
          className="bg-card border border-border rounded-xl p-5 space-y-4"
          data-ocid="profile.display_name.card"
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Display Name
          </h2>
          <div className="flex items-center gap-3">
            <Input
              placeholder="Enter your display name"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="flex-1"
              data-ocid="profile.display_name.input"
            />
            <Button
              size="sm"
              onClick={handleSaveName}
              disabled={setDisplayName.isPending || !nameInput.trim()}
              className="gap-2"
              data-ocid="profile.display_name.save_button"
            >
              <Save className="w-4 h-4" />
              Save Name
            </Button>
          </div>
          {currentDisplayName && (
            <p className="text-sm text-muted-foreground">
              Current name:{" "}
              <span className="font-medium text-foreground">
                {currentDisplayName}
              </span>
            </p>
          )}
        </div>

        {/* Current Role */}
        <div
          className="bg-card border border-border rounded-xl p-5 space-y-4"
          data-ocid="profile.current_role.card"
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Current Role
          </h2>
          {(() => {
            const info = ROLE_INFO.find((r) => r.role === currentRole);
            if (!info) {
              return (
                <p className="text-sm text-muted-foreground">
                  No role assigned. Contact an admin to assign a role.
                </p>
              );
            }
            const { label, description, icon: Icon, color, activeBg } = info;
            return (
              <div
                className={cn(
                  "flex items-start gap-4 p-4 rounded-xl border text-left",
                  activeBg,
                  "ring-1 ring-inset ring-current",
                )}
              >
                <div
                  className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border",
                    color,
                  )}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">
                      {label}
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {description}
                  </p>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </Layout>
  );
}
