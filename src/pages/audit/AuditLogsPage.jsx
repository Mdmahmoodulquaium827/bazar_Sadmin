import { useState } from "react";
import { History } from "lucide-react";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";
import { useLanguage } from "../../context/LanguageContext";
import { useAuditLogsQuery } from "../../hooks/useAdminQueries";
import { formatShortDate } from "../../utils/formatters";

export default function AuditLogsPage() {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAuditLogsQuery({ page, limit: 20 });

  const logs = data?.data || [];
  const pagination = data?.pagination || {
    currentPage: 1,
    totalPages: 1,
    totalLogs: 0,
    perPage: 20,
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
          {t("audit.title")}
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">{t("audit.subtitle")}</p>
      </div>

      <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
        {isLoading ? (
          <div className="py-16 text-center text-xs text-neutral-400">
            {t("audit.loading")}
          </div>
        ) : logs.length === 0 ? (
          <EmptyState
            icon={History}
            title={t("audit.emptyTitle")}
            description={t("audit.emptyDesc")}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-neutral-100 text-[11px] font-semibold text-neutral-500">
                  <th className="py-3 px-3">{t("audit.actionCol")}</th>
                  <th className="py-3 px-3">{t("audit.detailsCol")}</th>
                  <th className="py-3 px-3">{t("audit.actorCol")}</th>
                  <th className="py-3 px-3 text-right">{t("audit.timeCol")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-[#FAFAFB]">
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-1 rounded-lg bg-[#FFF3EF] text-[#D94118] text-[11px] font-semibold whitespace-nowrap">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-neutral-700">
                      {log.details || `${log.targetType} ${log.targetId}`}
                    </td>
                    <td className="py-3 px-3 text-xs text-neutral-500">
                      {log.actorName || log.actorEmail || "System"}
                    </td>
                    <td className="py-3 px-3 text-right text-xs text-neutral-400 tabular-nums whitespace-nowrap">
                      {formatShortDate(log.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalLogs > 0 && (
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalLogs}
            perPage={pagination.perPage}
            itemLabel={t("common.events")}
            onPageChange={setPage}
          />
        )}
      </section>
    </div>
  );
}
