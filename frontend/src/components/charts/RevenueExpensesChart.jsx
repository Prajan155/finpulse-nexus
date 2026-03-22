import { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import useRevenueExpenses from "../../hooks/useRevenueExpenses";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import { formatLargeNumber } from "../../utils/formatters";

function RevenueTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  const revenue = payload.find((p) => p.dataKey === "revenue")?.value;
  const expenses = payload.find((p) => p.dataKey === "expenses")?.value;

  return (
    <div className="chart-tooltip premium ultra-chart-tooltip">
      <div className="chart-tooltip-date">{label}</div>
      <div className="revenue">Revenue: {formatLargeNumber(revenue)}</div>
      <div className="expenses">Expenses: {formatLargeNumber(expenses)}</div>
    </div>
  );
}

function RevenueExpensesChart({ selectedSymbol }) {
  const [frequency, setFrequency] = useState("quarterly");

  const { data, loading, error } = useRevenueExpenses(selectedSymbol, frequency);

  const chartData = useMemo(() => {
    if (!data?.points) return [];
    return data.points.map((p) => ({
      date: p.date,
      revenue: Number(p.revenue) || 0,
      expenses: Number(p.expenses) || 0,
    }));
  }, [data]);

  const stats = useMemo(() => {
    if (!chartData.length) return null;

    const latest = chartData[chartData.length - 1];
    const prev = chartData[chartData.length - 2];

    const profit = latest.revenue - latest.expenses;
    const margin = latest.revenue ? (profit / latest.revenue) * 100 : 0;

    const growth =
      prev && prev.revenue
        ? ((latest.revenue - prev.revenue) / prev.revenue) * 100
        : null;

    return { latest, profit, margin, growth };
  }, [chartData]);

  const emptyStateMessage =
    frequency === "quarterly"
      ? "Quarterly revenue data is unavailable for this symbol. Try annual view."
      : "No annual revenue data available.";

  return (
    <section className="section-card revenue-chart-card upgraded premium-revenue-chart-card ultra-revenue-chart-card">
      <div className="chart-card-header premium-chart-header-v2 ultra-chart-header">
        <div className="chart-header-left">
          <span className="section-kicker">Business Quality</span>
          <h2 className="chart-title">Revenue vs Expenses</h2>
          <p className="chart-symbol">{selectedSymbol}</p>
        </div>

        <div className="chart-range-switcher">
          {["quarterly", "annual"].map((item) => (
            <button
              key={item}
              type="button"
              className={`range-btn ${frequency === item ? "active" : ""}`}
              onClick={() => setFrequency(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {stats && (
        <div className="revenue-stats-bar premium-revenue-stats-bar ultra-chart-stats-bar">
          <span className="metric-animate">
            Revenue: {formatLargeNumber(stats.latest.revenue)}
          </span>
          <span className="metric-animate">
            Expenses: {formatLargeNumber(stats.latest.expenses)}
          </span>
          <span
            className={`${
              stats.profit >= 0 ? "positive" : "negative"
            } metric-animate`}
          >
            Profit: {formatLargeNumber(stats.profit)}
          </span>
          <span className="metric-animate">
            Margin: {stats.margin.toFixed(2)}%
          </span>
          {stats.growth != null && (
            <span
              className={`${
                stats.growth >= 0 ? "positive" : "negative"
              } metric-animate`}
            >
              Growth: {stats.growth.toFixed(2)}%
            </span>
          )}
        </div>
      )}

      {loading && <LoadingSpinner text="Loading revenue structure..." />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && chartData.length > 0 && (
        <div className="chart-wrapper premium-chart-wrapper ultra-chart-wrapper">
          <ResponsiveContainer width="100%" height={390}>
            <AreaChart
              data={chartData}
              margin={{ top: 12, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="70%" stopColor="#3b82f6" stopOpacity={0.06} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.16} />
                  <stop offset="70%" stopColor="#ef4444" stopOpacity={0.05} />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0.01} />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="rgba(148,163,184,0.10)"
                strokeDasharray="3 7"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                stroke="#64748b"
                tickLine={false}
                axisLine={false}
                tickMargin={12}
              />

              <YAxis
                stroke="#64748b"
                tickFormatter={(v) => formatLargeNumber(v)}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                width={88}
              />

              <Tooltip
                content={<RevenueTooltip />}
                cursor={{
                  stroke: "rgba(148,163,184,0.24)",
                  strokeDasharray: "4 6",
                }}
              />

              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#3b82f6"
                fill="url(#revenueFill)"
                strokeWidth={2.6}
                isAnimationActive
                animationDuration={950}
              />

              <Area
                type="monotone"
                dataKey="expenses"
                stroke="#ef4444"
                fill="url(#expenseFill)"
                strokeWidth={2.2}
                isAnimationActive
                animationDuration={1050}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {stats && (
        <div className="revenue-insight premium-revenue-insight">
          {stats.margin > 15
            ? "Strong profitability with healthy margins. The business is efficiently converting revenue into profit."
            : stats.margin > 5
            ? "Moderate profitability. Margins are stable, but there is room for stronger operating efficiency."
            : "Low profitability. Expenses are taking a larger share of revenue, so efficiency needs improvement."}
        </div>
      )}

      {!loading && !error && chartData.length === 0 && (
        <div className="revenue-empty-state">
          <p>{emptyStateMessage}</p>

          {frequency === "quarterly" && (
            <button
              type="button"
              className="range-btn revenue-fallback-btn"
              onClick={() => setFrequency("annual")}
            >
              Switch to annual
            </button>
          )}
        </div>
      )}
    </section>
  );
}

export default RevenueExpensesChart;