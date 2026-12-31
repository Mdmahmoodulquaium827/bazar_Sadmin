import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import RevenueChart from "../../components/dashboard/RevenueChart";
import { useLanguage } from "../../context/LanguageContext";
import { useAnalyticsQuery } from "../../hooks/useAdminQueries";
import { formatCurrency } from "../../utils/formatters";

const PIE_COLORS = ["#F04E23", "#065F46", "#111827", "#D97706"];

export default function AnalyticsPage() {
  const { t } = useLanguage();
  const { data, isLoading, isError, error } = useAnalyticsQuery();
  const analytics = data?.data;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
          {t("analytics.title")}
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          {t("analytics.subtitle")}
        </p>
      </div>

      {isError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error?.message || "Failed to load analytics."}
        </div>
      )}

      {isLoading ? (
        <div className="py-20 text-center text-xs text-neutral-400">
          {t("analytics.calculating")}
        </div>
      ) : (
        <>
          <RevenueChart
            data={analytics?.revenueTrend || []}
            title={t("analytics.trend14d")}
            subtitle={t("analytics.trend14dSub")}
            height={280}
          />

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
              <h3 className="text-sm font-bold text-neutral-900">
                {t("analytics.stockByCategory")}
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5 mb-4">
                {t("analytics.stockByCategorySub")}
              </p>
              <div style={{ width: "100%", height: 260 }}>
                <ResponsiveContainer>
                  <BarChart
                    data={analytics?.categoryBreakdown || []}
                    margin={{ top: 8, right: 8, left: -16, bottom: 20 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#F0F1F3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="category"
                      tick={{ fontSize: 10, fill: "#6B7280" }}
                      angle={-25}
                      textAnchor="end"
                      interval={0}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#6B7280" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #E5E7EB",
                        fontSize: 12,
                      }}
                    />
                    <Bar
                      dataKey="totalStock"
                      name={t("analytics.totalStock")}
                      fill="#065F46"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
              <h3 className="text-sm font-bold text-neutral-900">
                {t("analytics.paymentMethods")}
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5 mb-4">
                {t("analytics.paymentMethodsSub")}
              </p>
              {(analytics?.paymentBreakdown || []).length === 0 ? (
                <p className="text-xs text-neutral-500 py-20 text-center">
                  {t("analytics.noOrderData")}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
                  <div style={{ width: "100%", height: 220 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie
                          data={analytics.paymentBreakdown}
                          dataKey="revenue"
                          nameKey="method"
                          innerRadius={52}
                          outerRadius={82}
                          paddingAngle={4}
                        >
                          {analytics.paymentBreakdown.map((entry, idx) => (
                            <Cell
                              key={entry.key}
                              fill={PIE_COLORS[idx % PIE_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip formatter={(val) => formatCurrency(val)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-3">
                    {analytics.paymentBreakdown.map((p, idx) => (
                      <div
                        key={p.key}
                        className="p-3 rounded-xl bg-[#F6F6F7] flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                PIE_COLORS[idx % PIE_COLORS.length],
                            }}
                          />
                          <div>
                            <p className="text-xs font-semibold text-neutral-900">
                              {p.method}
                            </p>
                            <p className="text-[10px] text-neutral-400">
                              {p.count} {t("analytics.ordersCount")}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-neutral-950 tabular-nums">
                          {formatCurrency(p.revenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>

          <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
            <h3 className="text-sm font-bold text-neutral-900 mb-3">
              {t("analytics.topProducts")}
            </h3>
            {(analytics?.topProducts || []).length === 0 ? (
              <p className="text-xs text-neutral-500 py-8 text-center">
                {t("analytics.noTopProducts")}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[420px]">
                  <thead>
                    <tr className="border-b border-neutral-100 text-neutral-400 font-semibold">
                      <th className="py-2.5 pr-3">{t("analytics.productCol")}</th>
                      <th className="py-2.5 px-3">{t("analytics.unitsSold")}</th>
                      <th className="py-2.5 pl-3 text-right">
                        {t("analytics.revenue")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {analytics.topProducts.map((item) => (
                      <tr key={item.title}>
                        <td className="py-3 pr-3 font-semibold text-neutral-900">
                          {item.title}
                        </td>
                        <td className="py-3 px-3 text-neutral-600 tabular-nums">
                          {item.units}
                        </td>
                        <td className="py-3 pl-3 text-right font-bold text-neutral-950 tabular-nums">
                          {formatCurrency(item.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
