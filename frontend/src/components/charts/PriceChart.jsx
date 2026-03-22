import { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
} from "recharts";
import useStockHistory from "../../hooks/useStockHistory";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import { formatPrice } from "../../utils/formatters";

function formatChartDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  const point = payload[0]?.payload;

  return (
    <div className="chart-tooltip premium-tooltip ultra-chart-tooltip">
      <div className="tooltip-date">{formatChartDate(label)}</div>

      <div className="tooltip-row">
        <span>Close</span>
        <strong>{formatPrice(point?.close)}</strong>
      </div>

      <div className="tooltip-row">
        <span>Open</span>
        <strong>{formatPrice(point?.open)}</strong>
      </div>

      <div className="tooltip-row">
        <span>High</span>
        <strong>{formatPrice(point?.high)}</strong>
      </div>

      <div className="tooltip-row">
        <span>Low</span>
        <strong>{formatPrice(point?.low)}</strong>
      </div>
    </div>
  );
}

function PriceChart({ selectedSymbol }) {
  const [range, setRange] = useState("6mo");
  const { data, loading, error } = useStockHistory(selectedSymbol, "1d", range);

  const chartData = useMemo(() => {
    if (!data) return [];

    const points = Array.isArray(data)
      ? data
      : Array.isArray(data?.points)
      ? data.points
      : [];

    return points
      .filter((p) => p?.date && p?.close != null)
      .map((p) => ({
        date: p.date,
        open: Number(p.open),
        high: Number(p.high),
        low: Number(p.low),
        close: Number(p.close),
      }));
  }, [data]);

  const stats = useMemo(() => {
    if (!chartData.length) return null;

    const start = chartData[0].close;
    const end = chartData[chartData.length - 1].close;
    const change = end - start;
    const percent = start ? (change / start) * 100 : 0;

    const high = Math.max(...chartData.map((d) => d.close));
    const low = Math.min(...chartData.map((d) => d.close));

    return { start, end, change, percent, high, low };
  }, [chartData]);

  const isPositive = (stats?.change ?? 0) >= 0;
  const tone = isPositive ? "positive" : "negative";
  const color = isPositive ? "#22c55e" : "#ef4444";
  const fillId = isPositive ? "priceGreenFill" : "priceRedFill";
  const lineGlowId = isPositive ? "priceGreenGlow" : "priceRedGlow";

  return (
    <section className="section-card price-chart-card upgraded premium-price-chart-card ultra-price-chart-card">
      <div className="chart-card-header premium-chart-header-v2 ultra-chart-header">
        <div className="chart-header-left">
          <span className="section-kicker">Market Structure</span>
          <h2 className="chart-title">Price History</h2>
          <p className="chart-symbol">{selectedSymbol}</p>
        </div>

        <div className="chart-range-grid ultra-chart-range-grid">
          {["1mo", "3mo", "6mo", "1y", "2y", "5y"].map((item) => (
            <button
              key={item}
              type="button"
              className={`range-btn ${range === item ? "active" : ""}`}
              onClick={() => setRange(item)}
            >
              {item.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {stats && (
        <div className="chart-stats-bar premium-chart-stats-bar ultra-chart-stats-bar">
          <span className="metric-animate">Start: {formatPrice(stats.start)}</span>
          <span className="metric-animate">End: {formatPrice(stats.end)}</span>
          <span className={`chart-change ${tone} metric-animate`}>
            Change: {isPositive ? "+" : ""}
            {formatPrice(stats.change)} ({stats.percent.toFixed(2)}%)
          </span>
          <span className="metric-animate">High: {formatPrice(stats.high)}</span>
          <span className="metric-animate">Low: {formatPrice(stats.low)}</span>
        </div>
      )}

      {loading && <LoadingSpinner text="Loading price history..." />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && chartData.length > 0 && (
        <div className="chart-wrapper premium-chart-wrapper ultra-chart-wrapper">
          <ResponsiveContainer width="100%" height={410}>
            <LineChart data={chartData} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.22} />
                  <stop offset="65%" stopColor={color} stopOpacity={0.08} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.01} />
                </linearGradient>

                <filter id={lineGlowId} x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <CartesianGrid
                stroke="rgba(148,163,184,0.10)"
                strokeDasharray="3 7"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatChartDate}
                stroke="#64748b"
                tickLine={false}
                axisLine={false}
                minTickGap={34}
                tickMargin={12}
              />

              <YAxis
                stroke="#64748b"
                tickFormatter={(v) => formatPrice(v)}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                width={86}
                domain={[
                  (dataMin) => Math.floor((dataMin * 0.985) / 10) * 10,
                  (dataMax) => Math.ceil((dataMax * 1.015) / 10) * 10,
                ]}
              />

              <Tooltip
                content={<CustomTooltip />}
                cursor={{ stroke: "rgba(148,163,184,0.24)", strokeDasharray: "4 6" }}
              />

              <Area
                type="monotone"
                dataKey="close"
                stroke="none"
                fill={`url(#${fillId})`}
                isAnimationActive
                animationDuration={900}
              />

              <Line
                type="monotone"
                dataKey="close"
                stroke={color}
                strokeWidth={3}
                dot={false}
                activeDot={{
                  r: 6,
                  stroke: color,
                  strokeWidth: 2,
                  fill: "#0b1220",
                }}
                filter={`url(#${lineGlowId})`}
                isAnimationActive
                animationDuration={1000}
                animationEasing="ease-out"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {!loading && !error && chartData.length === 0 && (
        <p>No history data available.</p>
      )}
    </section>
  );
}

export default PriceChart;