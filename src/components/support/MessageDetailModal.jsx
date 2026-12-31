import Modal from "../common/Modal";
import Avatar from "../common/Avatar";
import StatusBadge from "../common/StatusBadge";
import { MESSAGE_STATUS_META } from "../../constants/statuses";
import { useLanguage } from "../../context/LanguageContext";
import { getStatusLabel } from "../../i18n/translations";
import { formatShortDate } from "../../utils/formatters";

export default function MessageDetailModal({
  message,
  onClose,
  onToggleStatus,
  updating,
}) {
  const { lang, t } = useLanguage();
  if (!message) return null;
  const meta = MESSAGE_STATUS_META[message.status] || MESSAGE_STATUS_META.new;
  const nextStatus = message.status === "new" ? "replied" : "new";

  return (
    <Modal
      open={Boolean(message)}
      onClose={onClose}
      title={t("support.modalTitle")}
      subtitle={`${t("support.received")} ${formatShortDate(message.createdAt)}`}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar name={message.name} email={message.email} size="md" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-neutral-950 truncate">
                {message.name}
              </p>
              <p className="text-xs text-neutral-500 truncate">
                {message.email}
              </p>
            </div>
          </div>
          <StatusBadge
            label={getStatusLabel(message.status, lang)}
            className={meta.className}
          />
        </div>

        <div className="p-4 rounded-xl bg-[#F6F6F7] border border-neutral-200/70 text-sm text-neutral-800 leading-relaxed whitespace-pre-wrap">
          {message.message}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-neutral-100">
          <a
            href={`mailto:${message.email}?subject=Re: Your Bazar Support Request`}
            className="px-4 py-2 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 transition"
          >
            {t("support.replyEmail")}
          </a>
          <button
            type="button"
            disabled={updating}
            onClick={() => onToggleStatus(message._id, nextStatus)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold text-white transition cursor-pointer disabled:opacity-60 ${
              nextStatus === "replied"
                ? "bg-emerald-700 hover:bg-emerald-800"
                : "bg-neutral-900 hover:bg-neutral-800"
            }`}
          >
            {nextStatus === "replied"
              ? t("support.markReplied")
              : t("support.reopenNew")}
          </button>
        </div>
      </div>
    </Modal>
  );
}
