import { useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

const COLORS = [
  "#3b82f6",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#a855f7",
  "#06b6d4",
  "#f97316",
  "#84cc16",
  "#ec4899",
  "#14b8a6",
  "#8b5cf6",
  "#eab308",
];

function formatPercent(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0.0%";
  return `${num.toFixed(1)}%`;
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;

  const item = payload[0];

  return (
    <div className="allocation-tooltip-box premium-allocation-tooltip-box">
      <div className="allocation-tooltip-title">{item.name}</div>
      <div className="allocation-tooltip-row">
        <span className="allocation-tooltip-label">Weight</span>
        <span className="allocation-tooltip-value">
          {formatPercent(item.value)}
        </span>
      </div>
    </div>
  );
}

function PortfolioAllocationChart({ positions = [] }) {
  const chartData = useMemo(() => {
    return positions
      .filter((item) => item.symbol && Number(item.weight) > 0)
      .map((item) => ({
        name: item.symbol.toUpperCase().trim(),
        value: Number(item.weight),
      }))
      .sort((a, b) => b.value - a.value);
  }, [positions]);

  if (!chartData.length) return null;

  const topHolding = chartData[0];
  const totalHoldings = chartData.length;
  const top3Weight = chartData
    .slice(0, 3)
    .reduce((sum, item) => sum + Number(item.value || 0), 0);

  return (
    <section className="section-card premium-allocation-command-card">
      <div className="portfolio-chart-header allocation-header-v3">
        <div>
          <p className="section-kicker firepulse-kicker">Allocation Map</p>
          <h2 className="firepulse-title">Portfolio Allocation</h2>
          <p className="chart-subtitle">
            Visual weight distribution across your current holdings
          </p>
        </div>
      </div>

      <div className="allocation-insight-banner premium-allocation-insight-banner">
        <strong>FirePulse Insight:</strong> A portfolio that spreads conviction
        intelligently is more resilient than one that chases only a few winners.
      </div>

      <div className="allocation-top-strip-v3">
        <div className="allocation-top-stat premium-top-stat">
          <span className="allocation-top-label">Top Holding</span>
          <strong className="allocation-top-value">{topHolding.name}</strong>
        </div>

        <div className="allocation-top-stat premium-top-stat">
          <span className="allocation-top-label">Top Weight</span>
          <strong className="allocation-top-value">
            {formatPercent(topHolding.value)}
          </strong>
        </div>

        <div className="allocation-top-stat premium-top-stat">
          <span className="allocation-top-label">Top 3 Exposure</span>
          <strong className="allocation-top-value">
            {formatPercent(top3Weight)}
          </strong>
        </div>

        <div className="allocation-top-stat premium-top-stat">
          <span className="allocation-top-label">Holdings</span>
          <strong className="allocation-top-value">{totalHoldings}</strong>
        </div>
      </div>

      <div className="allocation-chart-layout premium-allocation-layout-v3">
        <div className="allocation-chart-main">
          <div className="allocation-chart-wrap premium-allocation-chart-wrap-v3">
            <ResponsiveContainer width="100%" height={340}>
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={82}
                  outerRadius={128}
                  paddingAngle={chartData.length === 1 ? 0 : 3}
                  stroke="rgba(255,255,255,0.8)"
                  strokeWidth={1.2}
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${entry.name}-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip content={<CustomTooltip />} />

                <text
                  x="50%"
                  y="46%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="allocation-center-title"
                >
                  FirePulse
                </text>

                <text
                  x="50%"
                  y="56%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="allocation-center-subtitle"
                >
                  Allocation Engine
                </text>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="allocation-legend-panel premium-allocation-legend-panel">
          <div className="allocation-legend-header premium-allocation-legend-header">
            <span>Holdings Breakdown</span>
          </div>

          <div className="allocation-legend-list premium-allocation-legend-list">
            {chartData.map((item, index) => (
              <div key={item.name} className="allocation-legend-row premium-allocation-legend-row">
                <div className="allocation-legend-left">
                  <span
                    className="allocation-legend-dot"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="allocation-legend-name">{item.name}</span>
                </div>

                <span className="allocation-legend-value">
                  {formatPercent(item.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default PortfolioAllocationChart;