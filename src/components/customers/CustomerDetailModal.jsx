import Modal from "../common/Modal";
import Avatar from "../common/Avatar";
import StatusBadge from "../common/StatusBadge";
import { ROLE_META } from "../../constants/statuses";
import { useLanguage } from "../../context/LanguageContext";
import { getRoleLabel } from "../../i18n/translations";
import { formatCurrency, formatDateOnly } from "../../utils/formatters";

export default function CustomerDetailModal({ customer, onClose }) {
  const { lang, t } = useLanguage();
  if (!customer) return null;
  const roleMeta = ROLE_META[customer.role] || ROLE_META.customer;

  return (
    <Modal
      open={Boolean(customer)}
      onClose={onClose}
      title={t("customers.modalTitle")}
      subtitle={`${t("customers.joined")} ${formatDateOnly(customer.createdAt)}`}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3.5 p-4 rounded-xl bg-[#F6F6F7] border border-neutral-200/70">
          <Avatar name={customer.name} email={customer.email} size="lg" />
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-neutral-950 truncate">
              {customer.name}
            </h3>
            <p className="text-xs text-neutral-500 truncate">{customer.email}</p>
            <div className="mt-1.5">
              <StatusBadge
                label={getRoleLabel(customer.role, lang)}
                className={roleMeta.className}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl border border-neutral-200/80">
            <p className="text-[11px] text-neutral-400">
              {t("customers.totalOrders")}
            </p>
            <p className="text-xl font-bold text-neutral-950 tabular-nums mt-0.5">
              {customer.orderCount || 0}
            </p>
          </div>
          <div className="p-3.5 rounded-xl border border-neutral-200/80">
            <p className="text-[11px] text-neutral-400">
              {t("customers.lifetimeSpend")}
            </p>
            <p className="text-xl font-bold text-neutral-950 tabular-nums mt-0.5">
              {formatCurrency(customer.totalSpent || 0)}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-neutral-200/80 text-xs space-y-2">
          <div>
            <p className="text-neutral-400">{t("common.phone")}</p>
            <p className="font-semibold text-neutral-900">
              {customer.phone || t("customers.notProvided")}
            </p>
          </div>
          <div>
            <p className="text-neutral-400">{t("customers.defaultAddress")}</p>
            <p className="font-semibold text-neutral-900">
              {customer.address || t("customers.notProvided")}
            </p>
          </div>
          <div>
            <p className="text-neutral-400">{t("customers.lastOrder")}</p>
            <p className="font-semibold text-neutral-900">
              {customer.lastOrderAt
                ? formatDateOnly(customer.lastOrderAt)
                : t("customers.noOrdersYet")}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
