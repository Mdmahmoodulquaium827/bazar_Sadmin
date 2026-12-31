import { useState } from "react";
import {
  Download,
  RefreshCw,
  Plus,
  Search,
  ShoppingBag,
  Clock,
  Truck,
  CheckCircle2,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import QuickStatsGrid from "../../components/dashboard/QuickStatsGrid";
import OrderTable from "../../components/orders/OrderTable";
import OrderDetailModal from "../../components/orders/OrderDetailModal";
import NewOrderModal from "../../components/orders/NewOrderModal";
import Pagination from "../../components/common/Pagination";
import { ORDER_STATUS_FILTERS } from "../../constants/statuses";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { getStatusLabel } from "../../i18n/translations";
import { useDebounce } from "../../hooks/useDebounce";
import {
  useCreateOrderMutation,
  useOrdersQuery,
  useOverviewQuery,
  useUpdateOrderStatusMutation,
} from "../../hooks/useAdminQueries";
import { exportOrdersToCsv, formatCurrency } from "../../utils/formatters";

export default function OrderQueuePage() {
  const { autoRefresh } = useAuth();
  const { lang, t } = useLanguage();
  const pollMs = autoRefresh ? 10000 : false;

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newOrderOpen, setNewOrderOpen] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 300);

  const overviewQuery = useOverviewQuery(pollMs);
  const ordersQuery = useOrdersQuery(
    {
      page,
      limit: 10,
      status: statusFilter,
      search: debouncedSearch,
    },
    pollMs
  );

  const updateStatusMutation = useUpdateOrderStatusMutation();
  const createOrderMutation = useCreateOrderMutation();

  const overview = overviewQuery.data?.data;
  const orders = ordersQuery.data?.data || [];
  const pagination = ordersQuery.data?.pagination || {
    currentPage: 1,
    totalPages: 1,
    totalOrders: 0,
    perPage: 10,
  };

  const quickStats = [
    {
      label: t("orders.stats.totalOrders"),
      value: String(overview?.totalOrders ?? 0).padStart(2, "0"),
      icon: ShoppingBag,
      iconBg: "bg-[#FFF3EF] text-[#F04E23]",
      trendText: `${overview?.statusCounts?.delivered ?? 0}`,
      subText: t("orders.stats.fulfilledTotal"),
    },
    {
      label: t("orders.stats.confirmed"),
      value: String(overview?.unfulfilledCount ?? 0).padStart(2, "0"),
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
      trendText: t("orders.stats.action"),
      subText: t("orders.stats.needsDispatch"),
    },
    {
      label: t("orders.stats.processing"),
      value: String(overview?.processingCount ?? 0).padStart(2, "0"),
      icon: Truck,
      iconBg: "bg-[#FFF3EF] text-[#D94118]",
      trendText: `${overview?.cancelledCount ?? 0}`,
      trendTone: (overview?.cancelledCount ?? 0) > 0 ? "negative" : "positive",
      subText: t("orders.stats.cancelled"),
    },
    {
      label: t("orders.stats.fulfilledToday"),
      value: String(overview?.fulfilledTodayCount ?? 0).padStart(2, "0"),
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-700",
      trendText: t("orders.stats.live"),
      subText: t("orders.stats.updatedToday"),
    },
    {
      label: t("orders.stats.revenueToday"),
      value: formatCurrency(overview?.revenueToday ?? 0),
      icon: DollarSign,
      iconBg: "bg-emerald-50 text-emerald-700",
      trendText: formatCurrency(overview?.totalRevenue ?? 0),
      subText: t("orders.stats.allTime"),
    },
    {
      label: t("orders.stats.avgOrderValue"),
      value: formatCurrency(overview?.avgOrderValue ?? 0),
      icon: TrendingUp,
      iconBg: "bg-neutral-100 text-neutral-800",
      trendText: `${overview?.totalCustomers ?? 0}`,
      subText: t("orders.stats.customers"),
    },
  ];

  const handleSync = () => {
    overviewQuery.refetch();
    ordersQuery.refetch();
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    const res = await updateStatusMutation.mutateAsync({
      id: orderId,
      status: nextStatus,
    });
    if (selectedOrder && selectedOrder._id === orderId) {
      setSelectedOrder(res.data || { ...selectedOrder, status: nextStatus });
    }
  };

  const isSyncing = overviewQuery.isFetching || ordersQuery.isFetching;

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
            {t("orders.title")}
          </h1>
        </div>

        <div className="flex flex-col sm:items-end gap-2">
          <div className="flex items-center gap-1.5 text-[11px] text-neutral-500">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                autoRefresh ? "bg-emerald-500 animate-pulse" : "bg-neutral-300"
              }`}
            />
            <span>
              {autoRefresh ? t("orders.autoRefreshing") : t("orders.autoPaused")}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => exportOrdersToCsv(orders)}
              disabled={orders.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 disabled:opacity-50 text-xs font-semibold text-neutral-800 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {t("common.export")}
            </button>

            <button
              type="button"
              onClick={handleSync}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-800 transition cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`}
              />
              {t("common.sync")}
            </button>

            <button
              type="button"
              onClick={() => setNewOrderOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F04E23] hover:bg-[#D94118] text-white text-xs font-semibold shadow-[0_4px_12px_rgba(240,78,35,0.28)] transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {t("orders.newOrder")}
            </button>
          </div>
        </div>
      </div>

      <QuickStatsGrid title={t("orders.quickStats")} stats={quickStats} />

      <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 mb-4">
          <h2 className="text-sm font-bold text-neutral-900 shrink-0">
            {t("orders.allOrders")}
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 xl:justify-end">
            <div className="relative flex-1 sm:max-w-[260px]">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setPage(1);
                }}
                placeholder={t("orders.searchPlaceholder")}
                className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] pl-8 pr-3 py-1.5 text-xs text-neutral-900 placeholder:text-neutral-400 outline-none focus:bg-white focus:border-[#F04E23] transition"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
              {ORDER_STATUS_FILTERS.map((filter) => {
                const active = statusFilter === filter.key;
                return (
                  <button
                    key={filter.key}
                    type="button"
                    onClick={() => {
                      setStatusFilter(filter.key);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition cursor-pointer shrink-0 ${
                      active
                        ? "bg-[#F04E23] text-white shadow-xs"
                        : "bg-white border border-neutral-200/80 text-neutral-600 hover:border-neutral-300 hover:text-neutral-950"
                    }`}
                  >
                    {getStatusLabel(filter.key, lang)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {ordersQuery.isLoading ? (
          <div className="py-16 text-center text-xs text-neutral-400">
            {t("orders.loadingOrders")}
          </div>
        ) : ordersQuery.isError ? (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {ordersQuery.error?.message || "Failed to load orders."}
          </div>
        ) : (
          <OrderTable
            orders={orders}
            onSelectOrder={setSelectedOrder}
            onStatusChange={handleStatusChange}
            updatingId={
              updateStatusMutation.isPending
                ? updateStatusMutation.variables?.id
                : null
            }
          />
        )}

        {!ordersQuery.isLoading && pagination.totalOrders > 0 && (
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalOrders}
            perPage={pagination.perPage}
            itemLabel={t("common.orders")}
            onPageChange={setPage}
          />
        )}
      </section>

      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onStatusChange={handleStatusChange}
        updating={updateStatusMutation.isPending}
      />

      <NewOrderModal
        open={newOrderOpen}
        onClose={() => setNewOrderOpen(false)}
        onSubmit={(payload) => createOrderMutation.mutateAsync(payload)}
        submitting={createOrderMutation.isPending}
      />
    </div>
  );
}
