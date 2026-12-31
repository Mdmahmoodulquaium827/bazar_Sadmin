import { useState } from "react";
import { Search, MessageSquare } from "lucide-react";
import Avatar from "../../components/common/Avatar";
import StatusBadge from "../../components/common/StatusBadge";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";
import MessageDetailModal from "../../components/support/MessageDetailModal";
import { MESSAGE_STATUS_META } from "../../constants/statuses";
import { useLanguage } from "../../context/LanguageContext";
import { getStatusLabel } from "../../i18n/translations";
import { useDebounce } from "../../hooks/useDebounce";
import {
  useMessagesQuery,
  useUpdateMessageStatusMutation,
} from "../../hooks/useAdminQueries";
import { formatShortDate } from "../../utils/formatters";

const FILTERS = ["all", "new", "replied"];

export default function SupportPage() {
  const { lang, t } = useLanguage();
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useMessagesQuery({
    status,
    search: debouncedSearch || undefined,
    page,
    limit: 12,
  });

  const updateMutation = useUpdateMessageStatusMutation();

  const messages = data?.data || [];
  const newCount = data?.newCount ?? 0;
  const pagination = data?.pagination || {
    currentPage: 1,
    totalPages: 1,
    totalMessages: 0,
    perPage: 12,
  };

  const handleToggleStatus = async (id, nextStatus) => {
    const res = await updateMutation.mutateAsync({ id, status: nextStatus });
    if (selected && selected._id === id) {
      setSelected(res.data || { ...selected, status: nextStatus });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
            {t("support.title")}
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t("support.subtitle")}
          </p>
        </div>
        {newCount > 0 && (
          <span className="px-3 py-1.5 rounded-xl bg-[#FFF3EF] border border-[#FCD2C4] text-[#D94118] text-xs font-bold tabular-nums">
            {newCount} {t("support.unread")}
          </span>
        )}
      </div>

      <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t("support.searchPlaceholder")}
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] pl-8 pr-3 py-2 text-xs outline-none focus:bg-white focus:border-[#F04E23]"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {FILTERS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setStatus(key);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  status === key
                    ? "bg-[#F04E23] text-white"
                    : "bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300"
                }`}
              >
                {getStatusLabel(key, lang)}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-xs text-neutral-400">
            {t("support.loading")}
          </div>
        ) : messages.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title={t("support.emptyTitle")}
            description={t("support.emptyDesc")}
          />
        ) : (
          <div className="divide-y divide-neutral-100">
            {messages.map((msg) => {
              const meta =
                MESSAGE_STATUS_META[msg.status] || MESSAGE_STATUS_META.new;
              return (
                <div
                  key={msg._id}
                  onClick={() => setSelected(msg)}
                  className="py-3.5 px-2 hover:bg-[#FAFAFB] rounded-xl flex items-start justify-between gap-4 cursor-pointer transition"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Avatar name={msg.name} email={msg.email} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-xs font-bold text-neutral-950">
                          {msg.name}
                        </p>
                        <span className="text-[11px] text-neutral-400">
                          {msg.email}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-600 line-clamp-2 mt-1">
                        {msg.message}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <StatusBadge
                      label={getStatusLabel(msg.status, lang)}
                      className={meta.className}
                    />
                    <span className="text-[10px] text-neutral-400 tabular-nums">
                      {formatShortDate(msg.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {pagination.totalMessages > 0 && (
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalMessages}
            perPage={pagination.perPage}
            itemLabel={t("common.messages")}
            onPageChange={setPage}
          />
        )}
      </section>

      <MessageDetailModal
        message={selected}
        onClose={() => setSelected(null)}
        onToggleStatus={handleToggleStatus}
        updating={updateMutation.isPending}
      />
    </div>
  );
}
