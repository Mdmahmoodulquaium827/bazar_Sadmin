import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { formatCurrency } from "../../utils/formatters";

export default function RevenueChart({
  data = [],
  title = "Revenue Trend",
  subtitle = "Daily revenue excluding cancelled orders",
  height = 260,
}) {
  return (
    <div className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-neutral-900">{title}</h3>
        <p className="text-xs text-neutral-500 mt-0.5">{subtitle}</p>
      </div>

      <div style={{ width: "100%", height }}>
        <ResponsiveContainer>
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="bazarRevenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F04E23" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#F04E23" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0F1F3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "#6B7280" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#6B7280" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #E5E7EB",
                boxShadow: "0 8px 24px rgba(15,23,42,0.08)",
                fontSize: 12,
              }}
              formatter={(value, name) =>
                name === "revenue" ? [formatCurrency(value), "Revenue"] : [value, "Orders"]
              }
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#F04E23"
              strokeWidth={2.2}
              fill="url(#bazarRevenueFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
