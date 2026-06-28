import { useUser } from "@/hooks/use-backend";
import AccountantPage from "@/pages/AccountantPage";
import AdminPage from "@/pages/AdminPage";
import CatalogPage from "@/pages/CatalogPage";
import DashboardPage from "@/pages/DashboardPage";
import DispatchPage from "@/pages/DispatchPage";
import InventoryPage from "@/pages/InventoryPage";
import LoginPage from "@/pages/LoginPage";
import ProductionEfficiencyReportPage from "@/pages/ProductionEfficiencyReportPage";
import ProductionPage from "@/pages/ProductionPage";
import ProfilePage from "@/pages/ProfilePage";
import SalesPage from "@/pages/SalesPage";
import SerialsPage from "@/pages/SerialsPage";
import WarrantyPage from "@/pages/WarrantyPage";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  Navigate,
  Outlet,
  createRootRoute,
  createRoute,
} from "@tanstack/react-router";

// Auth guard wrapper
function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isInitializing } = useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Loading Badger…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return <>{children}</>;
}

// Root route
const rootRoute = createRootRoute({
  component: () => (
    <AuthGuard>
      <Outlet />
    </AuthGuard>
  ),
});

// Role-based redirect on index
function RoleRedirect() {
  const { data: user, isLoading } = useUser();
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Loading Badger…</p>
        </div>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/dashboard" replace />;
  }
  switch (user.role) {
    case "admin":
      return <Navigate to="/admin" replace />;
    case "sales":
      return <Navigate to="/sales" replace />;
    case "production":
      return <Navigate to="/production" replace />;
    case "dispatch":
      return <Navigate to="/dispatch" replace />;
    case "accountant":
      return <Navigate to="/accountant" replace />;
    default:
      return <Navigate to="/dashboard" replace />;
  }
}

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: RoleRedirect,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DashboardPage,
});

const salesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/sales",
  component: SalesPage,
});

const productionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/production",
  component: ProductionPage,
});

const dispatchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dispatch",
  component: DispatchPage,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: ProfilePage,
});

const catalogRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/catalog",
  component: CatalogPage,
});

const serialsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/serials",
  component: SerialsPage,
});

const inventoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/inventory",
  component: InventoryPage,
});

const warrantyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/warranty",
  component: WarrantyPage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminPage,
});

const accountantRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/accountant",
  component: AccountantPage,
});

const productionEfficiencyReportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/production-efficiency-report",
  component: ProductionEfficiencyReportPage,
});

export const routeTree = rootRoute.addChildren([
  indexRoute,
  dashboardRoute,
  salesRoute,
  productionRoute,
  dispatchRoute,
  profileRoute,
  catalogRoute,
  serialsRoute,
  inventoryRoute,
  warrantyRoute,
  adminRoute,
  accountantRoute,
  productionEfficiencyReportRoute,
]);
