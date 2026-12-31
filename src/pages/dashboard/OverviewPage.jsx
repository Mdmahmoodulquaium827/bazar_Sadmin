import { Link } from "react-router-dom";
import {
  ShoppingBag,
  DollarSign,
  Package,
  Users,
  MessageSquare,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import QuickStatsGrid from "../../components/dashboard/QuickStatsGrid";
import RevenueChart from "../../components/dashboard/RevenueChart";
import StatusBadge from "../../components/common/StatusBadge";
import { ORDER_STATUS_META } from "../../constants/statuses";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { getStatusLabel } from "../../i18n/translations";
import { useOverviewQuery } from "../../hooks/useAdminQueries";
import { formatCurrency, formatShortDate } from "../../utils/formatters";

export default function OverviewPage() {
  const { autoRefresh } = useAuth();
  const { lang, t } = useLanguage();
  const { data, isLoading, isError, error } = useOverviewQuery(
    autoRefresh ? 15000 : false
  );
  const overview = data?.data;

  const stats = [
    {
      label: t("overview.totalRevenue"),
      value: formatCurrency(overview?.totalRevenue ?? 0),
      icon: DollarSign,
      iconBg: "bg-emerald-50 text-emerald-700",
      trendText: formatCurrency(overview?.revenueToday ?? 0),
      subText: t("overview.today"),
    },
    {
      label: t("overview.totalOrders"),
      value: String(overview?.totalOrders ?? 0),
      icon: ShoppingBag,
      iconBg: "bg-[#FFF3EF] text-[#F04E23]",
      trendText: `${overview?.unfulfilledCount ?? 0}`,
      subText: t("overview.pending"),
    },
    {
      label: t("overview.avgOrderValue"),
      value: formatCurrency(overview?.avgOrderValue ?? 0),
      icon: ShoppingBag,
      iconBg: "bg-neutral-100 text-neutral-800",
      trendText: `${overview?.deliveredCount ?? 0}`,
      subText: t("overview.fulfilled"),
    },
    {
      label: t("overview.productsLabel"),
      value: String(overview?.totalProducts ?? 0),
      icon: Package,
      iconBg: "bg-amber-50 text-amber-600",
      trendText: `${overview?.lowStockProductsCount ?? 0}`,
      trendTone:
        (overview?.lowStockProductsCount ?? 0) > 0 ? "negative" : "positive",
      subText: t("overview.lowStockTag"),
    },
    {
      label: t("overview.customersLabel"),
      value: String(overview?.totalCustomers ?? 0),
      icon: Users,
      iconBg: "bg-emerald-50 text-emerald-700",
      trendText: t("overview.active"),
      subText: t("overview.registered"),
    },
    {
      label: t("overview.unreadMessages"),
      value: String(overview?.unreadMessagesCount ?? 0),
      icon: MessageSquare,
      iconBg: "bg-[#FFF3EF] text-[#D94118]",
      trendText:
        (overview?.unreadMessagesCount ?? 0) > 0
          ? t("overview.reply")
          : t("overview.clear"),
      trendTone:
        (overview?.unreadMessagesCount ?? 0) > 0 ? "negative" : "positive",
      subText: t("overview.supportInbox"),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
            {t("overview.title")}
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t("overview.subtitle")}
          </p>
        </div>
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F04E23] hover:bg-[#D94118] text-white text-xs font-semibold transition"
        >
          {t("overview.openOrderQueue")} <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {isError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error?.message || "Failed to load overview metrics."}
        </div>
      )}

      <QuickStatsGrid title={t("overview.platformMetrics")} stats={stats} />

      <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-5">
        <RevenueChart
          data={overview?.revenueSeries || []}
          title={t("overview.revenue7d")}
          subtitle={t("overview.revenue7dSub")}
          height={280}
        />

        <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#F04E23]" />
              <h3 className="text-sm font-bold text-neutral-900">
                {t("overview.lowStock")}
              </h3>
            </div>
            <Link
              to="/catalog"
              className="text-xs font-semibold text-[#F04E23] hover:underline"
            >
              {t("overview.manage")}
            </Link>
          </div>

          {isLoading ? (
            <p className="text-xs text-neutral-400 py-6 text-center">
              {t("common.loading")}
            </p>
          ) : (overview?.lowStockProducts || []).length === 0 ? (
            <p className="text-xs text-neutral-500 py-6 text-center">
              {t("overview.allStocked")}
            </p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {overview.lowStockProducts.map((item) => (
                <div key={item._id} className="py-3 flex items-center gap-3">
                  <img
                    src={item.thumbnail}
                    alt=""
                    className="w-10 h-10 rounded-xl bg-neutral-100 object-contain p-1 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-neutral-900 truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-neutral-400 capitalize">
                      {item.category}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-bold tabular-nums ${
                      item.stock <= 3
                        ? "bg-rose-50 text-rose-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {item.stock} {t("common.left")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-neutral-900">
            {t("overview.recentOrders")}
          </h3>
          <Link
            to="/orders"
            className="text-xs font-semibold text-[#F04E23] hover:underline"
          >
            {t("overview.viewAll")}
          </Link>
        </div>

        {(overview?.recentOrders || []).length === 0 ? (
          <p className="text-xs text-neutral-500 py-6 text-center">
            {t("overview.noOrdersYet")}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[540px]">
              <thead>
                <tr className="border-b border-neutral-100 text-neutral-400 font-semibold">
                  <th className="py-2.5 pr-3">{t("overview.orderId")}</th>
                  <th className="py-2.5 px-3">{t("overview.customer")}</th>
                  <th className="py-2.5 px-3">{t("common.total")}</th>
                  <th className="py-2.5 px-3">{t("common.status")}</th>
                  <th className="py-2.5 pl-3 text-right">{t("common.date")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {overview.recentOrders.map((order) => {
                  const meta =
                    ORDER_STATUS_META[order.status] || ORDER_STATUS_META.confirmed;
                  return (
                    <tr key={order._id}>
                      <td className="py-3 pr-3 font-semibold text-neutral-900 tabular-nums">
                        {order.orderCode}
                      </td>
                      <td className="py-3 px-3 text-neutral-700">
                        {order.shipping?.fullName || order.userId?.name || "Customer"}
                      </td>
                      <td className="py-3 px-3 font-bold text-neutral-950 tabular-nums">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge
                          label={getStatusLabel(order.status, lang)}
                          className={meta.className}
                        />
                      </td>
                      <td className="py-3 pl-3 text-right text-neutral-400 tabular-nums">
                        {formatShortDate(order.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
