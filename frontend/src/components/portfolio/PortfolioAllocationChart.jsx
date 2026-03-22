import { useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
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

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;

  const item = payload[0];

  return (
    <div
      style={{
        background: "rgba(15, 23, 42, 0.96)",
        border: "1px solid rgba(148, 163, 184, 0.18)",
        borderRadius: "12px",
        padding: "10px 12px",
        color: "#f8fafc",
        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.25)",
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: "4px" }}>{item.name}</div>
      <div style={{ color: "#cbd5e1" }}>
        Weight: {Number(item.value).toFixed(2)}%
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
      }));
  }, [positions]);

  if (!chartData.length) return null;

  return (
    <div className="section-card portfolio-chart-card premium-allocation-card">
      <div className="portfolio-chart-header">
        <h3>Portfolio Allocation</h3>
        <p className="chart-subtitle">Weight distribution across holdings</p>
      </div>

      <div className="portfolio-chart-wrap">
        <ResponsiveContainer width="100%" height={340}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={72}
              outerRadius={120}
              paddingAngle={3}
              label={({ value }) => `${value.toFixed(0)}%`}
              labelLine={false}
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${entry.name}-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <text
              x="50%"
              y="49%"
              textAnchor="middle"
              dominantBaseline="middle"
              style={{
                fill: "#e5e7eb",
                fontSize: "18px",
                fontWeight: 700,
              }}
            >
              Allocation
            </text>

            <text
              x="50%"
              y="56%"
              textAnchor="middle"
              dominantBaseline="middle"
              style={{
                fill: "#94a3b8",
                fontSize: "12px",
                fontWeight: 600,
              }}
            >
              by weight
            </text>

            <Tooltip content={<CustomTooltip />} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default PortfolioAllocationChart;