import { Role } from "@/backend";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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
import {
  useAdminStats,
  useGenerateInviteLink,
  useListInviteLinks,
  useLowStockAlerts,
  useSetLowStockAlertPhone,
  useUpdateRole,
  useUser,
  useUsers,
} from "@/hooks/use-backend";
import { Bell, Check, Copy, Link, ShieldCheck, Users } from "lucide-react";
import { useState } from "react";

const ROLES: Role[] = [
  Role.admin,
  Role.sales,
  Role.production,
  Role.dispatch,
  Role.accountant,
];

const ROLE_LABELS: Record<Role, string> = {
  [Role.admin]: "Admin",
  [Role.sales]: "Sales",
  [Role.production]: "Production",
  [Role.dispatch]: "Dispatch",
  [Role.accountant]: "Accountant",
};

const ROLE_COLORS: Record<Role, string> = {
  [Role.admin]: "bg-primary/10 text-primary border-primary/20",
  [Role.sales]: "bg-accent/10 text-accent-foreground border-accent/20",
  [Role.production]:
    "bg-secondary/10 text-secondary-foreground border-secondary/20",
  [Role.dispatch]: "bg-muted text-muted-foreground border-border",
  [Role.accountant]: "bg-card text-foreground border-border",
};

function RoleBadge({ role }: { role: Role }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
        ROLE_COLORS[role]
      }`}
    >
      {ROLE_LABELS[role]}
    </span>
  );
}

function truncatePrincipal(p: string) {
  if (p.length <= 16) return p;
  return `${p.slice(0, 8)}\u2026${p.slice(-6)}`;
}

function formatTs(ts: bigint) {
  return new Date(Number(ts / 1_000_000n)).toLocaleDateString();
}

export default function AdminPage() {
  const { data: currentUser } = useUser();
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: users, isLoading: usersLoading } = useUsers();
  const { data: inviteLinks, isLoading: linksLoading } = useListInviteLinks();
  const generateLink = useGenerateInviteLink();
  const updateRole = useUpdateRole();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role>(Role.sales);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const { data: lowStockAlerts } = useLowStockAlerts();
  const setPhone = useSetLowStockAlertPhone();
  const [phoneInput, setPhoneInput] = useState("");
  const [phoneMessage, setPhoneMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  if (currentUser && currentUser.role !== Role.admin) {
    return (
      <Layout>
        <div className="p-6 flex flex-col items-center justify-center min-h-[40vh] gap-3">
          <ShieldCheck className="w-12 h-12 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">
            Admin Access Required
          </h2>
          <p className="text-muted-foreground text-sm">
            You need Admin role to access this page.
          </p>
        </div>
      </Layout>
    );
  }

  async function handleGenerate() {
    const url = await generateLink.mutateAsync(selectedRole);
    setGeneratedUrl(url);
  }

  async function handleCopy() {
    if (!generatedUrl) return;
    await navigator.clipboard.writeText(generatedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleOpenModal() {
    setGeneratedUrl(null);
    setCopied(false);
    setSelectedRole(Role.sales);
    setModalOpen(true);
  }

  return (
    <Layout>
      <div className="p-6 space-y-8" data-ocid="admin.page">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admin</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage users, roles and invite links.
          </p>
        </div>

        <section data-ocid="admin.stats.section">
          <h2 className="text-base font-semibold text-foreground mb-3">
            Overview
          </h2>
          {statsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {["s1", "s2", "s3", "s4", "s5", "s6"].map((k) => (
                <Skeleton key={k} className="h-20 rounded-lg" />
              ))}
            </div>
          ) : stats ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <Card data-ocid="admin.stats.total">
                <CardHeader className="pb-1 pt-3 px-4">
                  <CardTitle className="text-xs text-muted-foreground font-medium">
                    Total Users
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-3">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    <span className="text-2xl font-bold text-foreground">
                      {stats.totalUsers.toString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
              {ROLES.map((role) => (
                <Card key={role} data-ocid={`admin.stats.${role}`}>
                  <CardHeader className="pb-1 pt-3 px-4">
                    <CardTitle className="text-xs text-muted-foreground font-medium">
                      {ROLE_LABELS[role]}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-3">
                    <span className="text-2xl font-bold text-foreground">
                      {(
                        stats.byRole[role as keyof typeof stats.byRole] ?? 0n
                      ).toString()}
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : null}
        </section>

        <section data-ocid="admin.users.section">
          <h2 className="text-base font-semibold text-foreground mb-3">
            Users
          </h2>
          <Card>
            <CardContent className="p-0">
              {usersLoading ? (
                <div className="p-4 space-y-2">
                  {["s1", "s2", "s3"].map((k) => (
                    <Skeleton key={k} className="h-10" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Principal</TableHead>
                      <TableHead>Role</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(users ?? []).length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={3}
                          className="text-center text-muted-foreground py-8"
                          data-ocid="admin.users.empty_state"
                        >
                          No users yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      (users ?? []).map((u, idx) => (
                        <TableRow
                          key={u.principal.toString()}
                          data-ocid={`admin.users.item.${idx + 1}`}
                        >
                          <TableCell className="font-medium">
                            {u.displayName || "\u2014"}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {truncatePrincipal(u.principal.toString())}
                          </TableCell>
                          <TableCell>
                            <Select
                              value={(u.role as string) ?? Role.sales}
                              onValueChange={async (val) => {
                                await updateRole.mutateAsync(val as Role);
                              }}
                            >
                              <SelectTrigger
                                className="h-7 w-32 text-xs"
                                data-ocid={`admin.users.role_select.${idx + 1}`}
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {ROLES.map((r) => (
                                  <SelectItem key={r} value={r}>
                                    {ROLE_LABELS[r]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </section>

        <section data-ocid="admin.invite_links.section">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-foreground">
              Invite Links
            </h2>
            <Button
              size="sm"
              onClick={handleOpenModal}
              data-ocid="admin.invite_links.open_modal_button"
            >
              <Link className="w-3.5 h-3.5 mr-1.5" />
              Generate New Invite Link
            </Button>
          </div>
          <Card>
            <CardContent className="p-0">
              {linksLoading ? (
                <div className="p-4 space-y-2">
                  {["s1", "s2"].map((k) => (
                    <Skeleton key={k} className="h-10" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Created At</TableHead>
                      <TableHead>Created By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(inviteLinks ?? []).length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          className="text-center text-muted-foreground py-8"
                          data-ocid="admin.invite_links.empty_state"
                        >
                          No invite links generated yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      (inviteLinks ?? []).map((link, idx) => (
                        <TableRow
                          key={link.code}
                          data-ocid={`admin.invite_links.item.${idx + 1}`}
                        >
                          <TableCell className="font-mono text-xs">
                            {link.code}
                          </TableCell>
                          <TableCell>
                            <RoleBadge role={link.role} />
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatTs(link.createdAt)}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {truncatePrincipal(link.createdBy.toString())}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </section>

        <section data-ocid="admin.low_stock.section">
          <h2 className="text-base font-semibold text-foreground mb-3">
            Low Stock Alert Settings
          </h2>
          <Card>
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Bell className="w-4 h-4" />
                <span>
                  Current phone number:{" "}
                  <span className="font-medium text-foreground">
                    {lowStockAlerts?.phoneNumber || "Not set"}
                  </span>
                </span>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  placeholder="Enter phone number for SMS alerts..."
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="sm:flex-1"
                  data-ocid="admin.low_stock.input"
                />
                <Button
                  onClick={async () => {
                    setPhoneMessage(null);
                    if (!phoneInput.trim()) {
                      setPhoneMessage({
                        type: "error",
                        text: "Please enter a phone number.",
                      });
                      return;
                    }
                    try {
                      await setPhone.mutateAsync(phoneInput.trim());
                      setPhoneMessage({
                        type: "success",
                        text: "Phone number saved successfully.",
                      });
                      setPhoneInput("");
                    } catch {
                      setPhoneMessage({
                        type: "error",
                        text: "Failed to save phone number. Please try again.",
                      });
                    }
                  }}
                  disabled={setPhone.isPending}
                  data-ocid="admin.low_stock.save_button"
                >
                  {setPhone.isPending ? "Saving..." : "Save Phone Number"}
                </Button>
              </div>
              {phoneMessage && (
                <p
                  className={`text-sm ${
                    phoneMessage.type === "success"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                  data-ocid={`admin.low_stock.${phoneMessage.type}_state`}
                >
                  {phoneMessage.text}
                </p>
              )}
            </CardContent>
          </Card>
        </section>

        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogContent data-ocid="admin.invite_links.dialog">
            <DialogHeader>
              <DialogTitle>Generate Invite Link</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <p className="text-sm font-medium text-foreground">Role</p>
                <Select
                  value={selectedRole ?? Role.sales}
                  onValueChange={(v) => setSelectedRole(v as Role)}
                >
                  <SelectTrigger data-ocid="admin.invite_links.role_select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((r) => (
                      <SelectItem key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {!generatedUrl ? (
                <Button
                  className="w-full"
                  onClick={handleGenerate}
                  disabled={generateLink.isPending}
                  data-ocid="admin.invite_links.submit_button"
                >
                  {generateLink.isPending ? "Generating\u2026" : "Generate"}
                </Button>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Share this link with your team member:
                  </p>
                  <div className="flex items-center gap-2 p-2 bg-muted rounded-md border border-border">
                    <span className="text-xs font-mono break-all flex-1 text-foreground">
                      {generatedUrl}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCopy}
                      data-ocid="admin.invite_links.copy_button"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-primary" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </Button>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={handleOpenModal}
                    data-ocid="admin.invite_links.generate_another_button"
                  >
                    Generate Another
                  </Button>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
