import Modal from "../common/Modal";
import StatusBadge from "../common/StatusBadge";
import Avatar from "../common/Avatar";
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from "../../constants/statuses";
import { useLanguage } from "../../context/LanguageContext";
import { getStatusLabel } from "../../i18n/translations";
import { formatCurrency, formatShortDate } from "../../utils/formatters";

const NEXT_STATUSES = ["confirmed", "shipping", "delivered", "cancelled"];

export default function OrderDetailModal({
  order,
  onClose,
  onStatusChange,
  updating,
}) {
  const { lang, t } = useLanguage();
  if (!order) return null;

  const statusMeta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.confirmed;
  const paymentMeta =
    PAYMENT_STATUS_META[order.paymentMethod] || PAYMENT_STATUS_META.cod;
  const customerName = order.shipping?.fullName || order.userId?.name || "Customer";
  const customerEmail = order.userId?.email || "—";

  return (
    <Modal
      open={Boolean(order)}
      onClose={onClose}
      title={order.orderCode}
      subtitle={`${t("orders.detail.placedOn")} ${formatShortDate(order.createdAt)}`}
      maxWidth="max-w-xl"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-[#F6F6F7] border border-neutral-200/70">
          <div className="flex items-center gap-2">
            <StatusBadge
              label={getStatusLabel(order.status, lang)}
              className={statusMeta.className}
            />
            <StatusBadge
              label={getStatusLabel(order.paymentMethod || "cod", lang)}
              className={paymentMeta.className}
            />
          </div>
          <span className="text-base font-bold text-neutral-950 tabular-nums">
            {formatCurrency(order.totalAmount)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-3.5 rounded-xl border border-neutral-200/80">
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
              {t("orders.detail.customer")}
            </p>
            <div className="flex items-center gap-2.5">
              <Avatar name={customerName} email={customerEmail} size="md" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-neutral-950 truncate">
                  {customerName}
                </p>
                <p className="text-xs text-neutral-500 truncate">{customerEmail}</p>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-neutral-200/80 text-xs space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
              {t("orders.detail.shippingAddress")}
            </p>
            <p className="font-semibold text-neutral-900">
              {order.shipping?.phone || "—"}
            </p>
            <p className="text-neutral-600">{order.shipping?.address || "—"}</p>
            <p className="text-neutral-500">{order.shipping?.city || "—"}</p>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
            {t("orders.detail.orderItems")} ({order.items?.length || 0})
          </p>
          <div className="divide-y divide-neutral-100 border border-neutral-200/80 rounded-xl px-4">
            {(order.items || []).map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="py-3 flex items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-neutral-900 truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {t("common.qty")} {item.quantity} × {formatCurrency(item.unitPrice)} ·{" "}
                    {t("common.size")} {item.size}
                  </p>
                </div>
                <span className="font-bold text-neutral-950 tabular-nums shrink-0">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
            {t("orders.detail.updateStatus")}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {NEXT_STATUSES.map((key) => {
              const active = order.status === key;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={updating || active}
                  onClick={() => onStatusChange(order._id, key)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer disabled:cursor-not-allowed ${
                    active
                      ? "bg-[#F04E23] text-white border-[#F04E23]"
                      : "bg-white text-neutral-700 border-neutral-200 hover:border-[#F04E23] hover:text-[#D94118]"
                  }`}
                >
                  {getStatusLabel(key, lang)}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}
