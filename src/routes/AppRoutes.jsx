import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AdminLayout from "../layouts/AdminLayout";
import LoginPage from "../pages/auth/LoginPage";
import OrderQueuePage from "../pages/orders/OrderQueuePage";
import OverviewPage from "../pages/dashboard/OverviewPage";
import CatalogPage from "../pages/store/CatalogPage";
import CustomersPage from "../pages/customers/CustomersPage";
import SupportPage from "../pages/support/SupportPage";
import AnalyticsPage from "../pages/analytics/AnalyticsPage";
import StaffPage from "../pages/staff/StaffPage";
import AuditLogsPage from "../pages/audit/AuditLogsPage";
import SettingsPage from "../pages/settings/SettingsPage";

function ProtectedRoute({ children }) {
  const { firebaseUser, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F6F7] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#F04E23] text-white flex items-center justify-center font-extrabold text-lg animate-pulse">
          B
        </div>
        <p className="text-xs font-medium text-neutral-500">
          Connecting to Bazar Backend...
        </p>
      </div>
    );
  }

  if (!firebaseUser || !isAdmin) {
    return <LoginPage />;
  }

  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/orders" replace />} />
        <Route path="orders" element={<OrderQueuePage />} />
        <Route path="overview" element={<OverviewPage />} />
        <Route path="catalog" element={<CatalogPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="support" element={<SupportPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="staff" element={<StaffPage />} />
        <Route path="audit" element={<AuditLogsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/orders" replace />} />
    </Routes>
  );
}
