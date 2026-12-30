import { ArrowUpRight, ArrowDownRight, MoreHorizontal } from "lucide-react";

export default function QuickStatsGrid({ title = "Quick Stats", stats = [] }) {
  return (
    <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <h2 className="text-sm font-bold text-neutral-900">{title}</h2>
        <button
          type="button"
          aria-label="Stats options"
          className="text-neutral-400 hover:text-neutral-700 p-1 rounded-lg hover:bg-neutral-100 transition cursor-pointer"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const isNegative = stat.trendTone === "negative";
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-neutral-200/75 bg-white p-3.5 hover:border-[#FCD2C4] transition-colors flex flex-col justify-between min-h-[112px]"
            >
              <div className="flex items-center gap-2">
                {Icon && (
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                      stat.iconBg || "bg-[#FFF3EF] text-[#F04E23]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                )}
                <span className="text-[11px] font-medium text-neutral-500 truncate">
                  {stat.label}
                </span>
              </div>

              <div className="mt-3">
                <p className="text-xl sm:text-[22px] font-bold text-neutral-950 tracking-tight tabular-nums leading-none">
                  {stat.value}
                </p>
                {stat.trendText && (
                  <div className="flex items-center gap-1.5 mt-2 min-w-0">
                    <span
                      className={`inline-flex items-center justify-center w-4 h-4 rounded-full shrink-0 ${
                        isNegative
                          ? "bg-rose-50 text-rose-600"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {isNegative ? (
                        <ArrowDownRight className="w-3 h-3" />
                      ) : (
                        <ArrowUpRight className="w-3 h-3" />
                      )}
                    </span>
                    <span
                      className={`text-[11px] font-semibold tabular-nums shrink-0 ${
                        isNegative ? "text-rose-600" : "text-emerald-700"
                      }`}
                    >
                      {stat.trendText}
                    </span>
                    {stat.subText && (
                      <span className="text-[10px] text-neutral-400 truncate">
                        {stat.subText}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
