import Modal from "../common/Modal";
import StatusBadge from "../common/StatusBadge";
import Avatar from "../common/Avatar";
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from "../../constants/statuses";
import { formatCurrency, formatShortDate } from "../../utils/formatters";

const NEXT_STATUSES = [
  { key: "confirmed", label: "Confirmed" },
  { key: "shipping", label: "Processing" },
  { key: "delivered", label: "Fulfilled" },
  { key: "cancelled", label: "Cancelled" },
];

export default function OrderDetailModal({
  order,
  onClose,
  onStatusChange,
  updating,
}) {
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
      subtitle={`Placed on ${formatShortDate(order.createdAt)}`}
      maxWidth="max-w-xl"
    >
      <div className="space-y-5">
        {/* Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-[#F6F6F7] border border-neutral-200/70">
          <div className="flex items-center gap-2">
            <StatusBadge label={statusMeta.label} className={statusMeta.className} />
            <StatusBadge label={paymentMeta.label} className={paymentMeta.className} />
          </div>
          <span className="text-base font-bold text-neutral-950 tabular-nums">
            {formatCurrency(order.totalAmount)}
          </span>
        </div>

        {/* Customer & Shipping */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-3.5 rounded-xl border border-neutral-200/80">
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
              Customer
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
              Shipping Address
            </p>
            <p className="font-semibold text-neutral-900">
              {order.shipping?.phone || "—"}
            </p>
            <p className="text-neutral-600">{order.shipping?.address || "—"}</p>
            <p className="text-neutral-500">{order.shipping?.city || "—"}</p>
          </div>
        </div>

        {/* Order Items */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
            Order Items ({order.items?.length || 0})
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
                    Qty {item.quantity} × {formatCurrency(item.unitPrice)} · Size{" "}
                    {item.size}
                  </p>
                </div>
                <span className="font-bold text-neutral-950 tabular-nums shrink-0">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Update Fulfillment Status */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
            Update Fulfillment Status
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {NEXT_STATUSES.map((s) => {
              const active = order.status === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  disabled={updating || active}
                  onClick={() => onStatusChange(order._id, s.key)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer disabled:cursor-not-allowed ${
                    active
                      ? "bg-[#F04E23] text-white border-[#F04E23]"
                      : "bg-white text-neutral-700 border-neutral-200 hover:border-[#F04E23] hover:text-[#D94118]"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}
