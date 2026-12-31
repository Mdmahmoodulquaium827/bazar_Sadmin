import { useMemo, useState } from "react";
import {
  MoreHorizontal,
  Eye,
  CheckCircle2,
  Truck,
  XCircle,
  ShoppingBag,
} from "lucide-react";
import DataTable from "../tables/DataTable";
import Avatar from "../common/Avatar";
import StatusBadge from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from "../../constants/statuses";
import { useLanguage } from "../../context/LanguageContext";
import { getStatusLabel } from "../../i18n/translations";
import { formatCurrency, formatShortDate } from "../../utils/formatters";

function formatItemsSummary(items = []) {
  if (!items.length) return "—";
  const first = items[0];
  const label = `${first.quantity}× ${first.title}`;
  return items.length > 1 ? `${label} +${items.length - 1}` : label;
}

export default function OrderTable({
  orders = [],
  onSelectOrder,
  onStatusChange,
  updatingId,
}) {
  const [openMenuId, setOpenMenuId] = useState(null);
  const { lang, t } = useLanguage();

  const columns = useMemo(
    () => [
      {
        id: "customer",
        header: t("orders.table.name"),
        cell: ({ row }) => {
          const order = row.original;
          const name = order.shipping?.fullName || order.userId?.name || "Customer";
          const email = order.userId?.email || order.shipping?.phone || order.orderCode;
          return (
            <div className="flex items-center gap-3 min-w-[190px]">
              <Avatar name={name} email={email} size="md" />
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-neutral-950 truncate">
                  {name}
                </p>
                <p className="text-[11px] text-neutral-400 truncate">{email}</p>
              </div>
            </div>
          );
        },
      },
      {
        id: "items",
        header: t("orders.table.items"),
        cell: ({ row }) => (
          <p className="text-xs text-neutral-700 font-medium max-w-[160px] line-clamp-2 leading-snug">
            {formatItemsSummary(row.original.items)}
          </p>
        ),
      },
      {
        id: "total",
        header: t("orders.table.total"),
        cell: ({ row }) => (
          <span className="text-[13px] font-bold text-neutral-950 tabular-nums whitespace-nowrap">
            {formatCurrency(row.original.totalAmount)}
          </span>
        ),
      },
      {
        id: "payment",
        header: t("orders.table.payment"),
        cell: ({ row }) => {
          const key = row.original.paymentMethod || "cod";
          const meta = PAYMENT_STATUS_META[key] || PAYMENT_STATUS_META.cod;
          return (
            <StatusBadge
              label={getStatusLabel(key, lang)}
              className={meta.className}
            />
          );
        },
      },
      {
        id: "fulfillment",
        header: t("orders.table.fulfillment"),
        cell: ({ row }) => {
          const key = row.original.status || "confirmed";
          const meta = ORDER_STATUS_META[key] || ORDER_STATUS_META.confirmed;
          return (
            <StatusBadge
              label={getStatusLabel(key, lang)}
              className={meta.className}
            />
          );
        },
      },
      {
        id: "channel",
        header: t("orders.table.channel"),
        cell: ({ row }) => (
          <span className="text-xs text-neutral-600 font-medium whitespace-nowrap">
            {row.original.shipping?.city || "Online Store"}
          </span>
        ),
      },
      {
        id: "date",
        header: t("orders.table.date"),
        cell: ({ row }) => (
          <span className="text-xs text-neutral-500 whitespace-nowrap tabular-nums">
            {formatShortDate(row.original.createdAt)}
          </span>
        ),
      },
      {
        id: "action",
        header: t("orders.table.action"),
        meta: { headerClassName: "text-right", cellClassName: "text-right" },
        cell: ({ row }) => {
          const order = row.original;
          const isOpen = openMenuId === order._id;
          return (
            <div
              className="relative inline-block"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                disabled={updatingId === order._id}
                onClick={() => setOpenMenuId(isOpen ? null : order._id)}
                aria-label="Order actions"
                className="w-8 h-8 rounded-lg hover:bg-neutral-100 text-neutral-500 hover:text-neutral-900 inline-flex items-center justify-center transition cursor-pointer disabled:opacity-50"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {isOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setOpenMenuId(null)}
                  />
                  <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-neutral-200/80 rounded-xl shadow-xl p-1.5 z-20 text-left">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuId(null);
                        onSelectOrder(order);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> {t("orders.menu.viewDetails")}
                    </button>
                    {order.status !== "shipping" && (
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          onStatusChange(order._id, "shipping");
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[#D94118] hover:bg-[#FFF3EF] cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5" /> {t("orders.menu.markProcessing")}
                      </button>
                    )}
                    {order.status !== "delivered" && (
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          onStatusChange(order._id, "delivered");
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> {t("orders.menu.markFulfilled")}
                      </button>
                    )}
                    {order.status !== "cancelled" && (
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          onStatusChange(order._id, "cancelled");
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> {t("orders.menu.cancelOrder")}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        },
      },
    ],
    [openMenuId, onSelectOrder, onStatusChange, updatingId, lang, t]
  );

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title={t("orders.noOrders")}
        description={t("orders.noOrdersDesc")}
      />
    );
  }

  return (
    <>
      <div className="hidden md:block">
        <DataTable columns={columns} data={orders} onRowClick={onSelectOrder} />
      </div>

      <div className="md:hidden divide-y divide-neutral-100">
        <div className="grid grid-cols-[1.5fr_1fr_auto_auto] gap-2 pb-2 text-[11px] font-semibold text-neutral-400">
          <span>{t("orders.table.name")}</span>
          <span>{t("orders.table.items")}</span>
          <span className="text-right">{t("orders.table.total")}</span>
          <span className="w-7" />
        </div>
        {orders.map((order) => {
          const name = order.shipping?.fullName || order.userId?.name || "Customer";
          const email = order.userId?.email || order.shipping?.phone || "";
          const dotColor =
            order.status === "delivered"
              ? "bg-emerald-500"
              : order.status === "cancelled"
                ? "bg-rose-500"
                : order.status === "shipping"
                  ? "bg-[#F04E23]"
                  : "bg-amber-400";

          return (
            <div
              key={order._id}
              onClick={() => onSelectOrder(order)}
              className="grid grid-cols-[1.5fr_1fr_auto_auto] items-center gap-2 py-3 cursor-pointer active:bg-neutral-50"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Avatar name={name} email={email} size="sm" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-neutral-950 truncate">
                    {name}
                  </p>
                  <p className="text-[10px] text-neutral-400 truncate">
                    {email || order.orderCode}
                  </p>
                </div>
              </div>

              <div className="min-w-0">
                <p className="text-[11px] text-neutral-700 font-medium line-clamp-1">
                  {formatItemsSummary(order.items)}
                </p>
                <p className="text-[10px] text-neutral-400 tabular-nums">
                  {formatShortDate(order.createdAt)}
                </p>
              </div>

              <div className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <span className="text-xs font-bold text-neutral-950 tabular-nums">
                    {formatCurrency(order.totalAmount)}
                  </span>
                  <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                </div>
                <p className="text-[10px] text-neutral-400">
                  {order.paymentMethod === "card" ? "Card" : "COD"}
                </p>
              </div>

              <button
                type="button"
                aria-label="Open order details"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectOrder(order);
                }}
                className="w-7 h-7 rounded-lg hover:bg-neutral-100 flex items-center justify-center text-neutral-500"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
