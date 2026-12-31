import { Link, Navigate, Route, Routes } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { getRoleLabel } from "../i18n/translations";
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
import bazarLogo from "../assets/images/bazar-logo.ico";

function ProtectedRoute({ children }) {
  const { firebaseUser, canAccessPanel, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F6F7] flex flex-col items-center justify-center gap-3">
        <img
          src={bazarLogo}
          alt="Bazar Logo"
          className="w-12 h-12 object-contain rounded-xl animate-pulse"
        />
        <p className="text-xs font-medium text-neutral-500">
          {t("brand.connecting")}
        </p>
      </div>
    );
  }

  if (!firebaseUser || !canAccessPanel) {
    return <LoginPage />;
  }

  return children;
}

function PolicyGuard({ permission, titleKey, children }) {
  const { permissions, role } = useAuth();
  const { lang, t } = useLanguage();
  if (!permissions?.[permission]) {
    return (
      <div className="max-w-lg mx-auto mt-10 bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-8 text-center shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
        <div className="w-12 h-12 rounded-2xl bg-[#FFF3EF] text-[#F04E23] flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-extrabold text-neutral-950">
          {t(titleKey)}
        </h2>
        <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed">
          {t("restricted.message")} ({getRoleLabel(role, lang)})
        </p>
        <Link
          to="/orders"
          className="inline-flex mt-5 px-5 py-2.5 rounded-xl bg-[#F04E23] hover:bg-[#D94118] text-white text-xs font-semibold transition"
        >
          {t("restricted.backBtn")}
        </Link>
      </div>
    );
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
        <Route
          path="analytics"
          element={
            <PolicyGuard
              permission="canViewAnalytics"
              titleKey="restricted.analyticsTitle"
            >
              <AnalyticsPage />
            </PolicyGuard>
          }
        />
        <Route
          path="staff"
          element={
            <PolicyGuard
              permission="canManageRoles"
              titleKey="restricted.staffTitle"
            >
              <StaffPage />
            </PolicyGuard>
          }
        />
        <Route
          path="audit"
          element={
            <PolicyGuard
              permission="canViewAuditLogs"
              titleKey="restricted.auditTitle"
            >
              <AuditLogsPage />
            </PolicyGuard>
          }
        />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/orders" replace />} />
    </Routes>
  );
}
