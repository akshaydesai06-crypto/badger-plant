import { Role } from "@/backend";
import { useUser } from "@/hooks/use-backend";
import { cn } from "@/lib/utils";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link, useLocation } from "@tanstack/react-router";
import {
  BadgeDollarSign,
  BarChart3,
  BookOpen,
  ChevronRight,
  Factory,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Pencil,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Truck,
  User,
  Wrench,
  X,
} from "lucide-react";
import { useState } from "react";

const ROLE_LABELS: Record<Role, string> = {
  [Role.sales]: "Sales",
  [Role.production]: "Production",
  [Role.dispatch]: "Dispatch",
  [Role.admin]: "Admin",
  [Role.accountant]: "Accountant",
};

const ROLE_COLORS: Record<Role, string> = {
  [Role.sales]: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  [Role.production]: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  [Role.dispatch]: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  [Role.admin]: "bg-red-500/20 text-red-300 border-red-500/30",
  [Role.accountant]: "bg-purple-500/20 text-purple-300 border-purple-500/30",
};

const ALL_NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: null,
  },
  {
    label: "Sales Orders",
    href: "/sales",
    icon: ShoppingCart,
    roles: [Role.sales, Role.admin],
  },
  {
    label: "Production",
    href: "/production",
    icon: Factory,
    roles: [Role.production, Role.admin],
  },
  {
    label: "Dispatch",
    href: "/dispatch",
    icon: Truck,
    roles: [Role.dispatch, Role.admin],
  },
  {
    label: "Catalog",
    href: "/catalog",
    icon: BookOpen,
    roles: [Role.sales, Role.admin],
  },
  {
    label: "Serials",
    href: "/serials",
    icon: Wrench,
    roles: [Role.production, Role.admin],
  },
  {
    label: "Inventory",
    href: "/inventory",
    icon: Package,
    roles: [Role.production, Role.admin],
  },
  { label: "Warranty", href: "/warranty", icon: ShieldCheck, roles: null },
  {
    label: "Accounts",
    href: "/accountant",
    icon: BadgeDollarSign,
    roles: [Role.accountant, Role.admin],
  },
  { label: "Admin", href: "/admin", icon: Settings, roles: [Role.admin] },
  {
    label: "Production Report",
    href: "/production-efficiency-report",
    icon: BarChart3,
    roles: [Role.admin, Role.production, Role.accountant],
  },
  { label: "Profile", href: "/profile", icon: User, roles: null },
];

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { clear, identity } = useInternetIdentity();
  const { data: userProfile } = useUser();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const principalShort = identity
    ? `${identity.getPrincipal().toString().slice(0, 8)}…`
    : "";

  const userRole = userProfile?.role ?? null;
  const displayName = userProfile?.displayName ?? null;

  const NAV_ITEMS = ALL_NAV_ITEMS.filter(
    ({ roles }) =>
      roles === null || (userRole !== null && roles.includes(userRole)),
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Close sidebar"
          className="fixed inset-0 z-20 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape" || e.key === "Enter") setSidebarOpen(false);
          }}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 w-64 flex flex-col bg-card border-r border-border transition-transform duration-300 lg:relative lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Brand header */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-border">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-6 h-6 text-primary"
              aria-hidden="true"
            >
              <path
                d="M12 2L4 7v10l8 5 8-5V7l-8-5z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12 22V12"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12 12L4 7"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12 12l8-5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx="12"
                cy="12"
                r="2.5"
                fill="currentColor"
                opacity="0.25"
              />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <span className="font-display text-lg font-bold text-foreground tracking-tight">
              BADGER
            </span>
            <p className="text-xs text-muted-foreground font-body">
              Battery Plant
            </p>
          </div>
          <button
            type="button"
            className="lg:hidden text-muted-foreground hover:text-foreground"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav
          className="flex-1 py-4 overflow-y-auto"
          aria-label="Main navigation"
        >
          <ul className="space-y-0.5 px-3">
            {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
              const active =
                location.pathname === href ||
                (href !== "/" && location.pathname.startsWith(href));
              return (
                <li key={href}>
                  <Link
                    to={href}
                    data-ocid={`nav.${label.toLowerCase().replace(" ", "-")}.link`}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors duration-150",
                      active
                        ? "bg-primary/15 text-primary border-l-2 border-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary",
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{label}</span>
                    {active && <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User info + role badge */}
        <div className="px-4 py-4 border-t border-border space-y-3">
          {userRole && (
            <div
              className={cn(
                "flex items-center justify-center gap-1.5 px-2 py-1 rounded-full text-xs font-semibold border uppercase tracking-wide",
                ROLE_COLORS[userRole],
              )}
              data-ocid="user.role_badge"
            >
              {ROLE_LABELS[userRole]}
            </div>
          )}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center shrink-0">
              <User className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              {displayName ? (
                <>
                  <p className="text-xs font-medium text-foreground truncate">
                    {displayName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate font-mono">
                    {principalShort}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-medium text-foreground truncate">
                    Principal
                  </p>
                  <Link
                    to="/profile"
                    className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
                    data-ocid="nav.set_name_link"
                  >
                    <Pencil className="w-3 h-3" />
                    Set your name
                  </Link>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={clear}
              className="text-muted-foreground hover:text-destructive transition-colors p-1 rounded"
              aria-label="Sign out"
              data-ocid="nav.logout_button"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar (mobile) */}
        <header className="flex items-center gap-3 px-4 py-3 bg-card border-b border-border lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-foreground tracking-tight">
            BADGER
          </span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-background">{children}</main>

        {/* Footer */}
        <footer className="px-6 py-3 bg-card border-t border-border flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Badger Battery Plant
          </p>
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            Built with love using caffeine.ai
          </a>
        </footer>
      </div>
    </div>
  );
}
