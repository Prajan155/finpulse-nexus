import {
  Area,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import usePortfolioPerformance from "../../hooks/usePortfolioPerformance";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";

function formatCurrency(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "₹0.00";
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatPercent(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0.00%";
  return `${num.toFixed(2)}%`;
}

function formatCompactCurrency(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0";
  return `${Math.round(num).toLocaleString("en-IN")}`;
}

function enrichChartData(points = []) {
  return points.map((point) => {
    const portfolioValue = Number(point.portfolio_value ?? 0);
    const investedValue = Number(point.invested_value ?? 0);
    const delta = portfolioValue - investedValue;

    return {
      ...point,
      profit_band: delta > 0 ? delta : 0,
      loss_band: delta < 0 ? delta : 0,
    };
  });
}

function getPerformanceSummary(points = []) {
  if (!points.length) {
    return {
      latestPortfolioValue: 0,
      latestInvestedValue: 0,
      pnlValue: 0,
      pnlPercent: 0,
    };
  }

  const latest = points[points.length - 1];
  const latestPortfolioValue = Number(latest.portfolio_value ?? 0);
  const latestInvestedValue = Number(latest.invested_value ?? 0);
  const pnlValue = latestPortfolioValue - latestInvestedValue;
  const pnlPercent =
    latestInvestedValue > 0 ? (pnlValue / latestInvestedValue) * 100 : 0;

  return {
    latestPortfolioValue,
    latestInvestedValue,
    pnlValue,
    pnlPercent,
  };
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  const allowedKeys = [
    "portfolio_value",
    "invested_value",
    "nifty_return",
    "sensex_return",
  ];

  const unique = [];
  const seen = new Set();

  for (const entry of payload) {
    const key = entry?.dataKey;
    if (!allowedKeys.includes(key) || seen.has(key)) continue;
    seen.add(key);
    unique.push(entry);
  }

  return (
    <div className="portfolio-performance-tooltip">
      <div className="portfolio-performance-tooltip-date">{label}</div>

      {unique.map((entry) => {
        const key = entry.dataKey;
        const color = entry.color;

        let displayValue = "";
        if (key === "portfolio_value" || key === "invested_value") {
          displayValue = formatCurrency(entry.value);
        } else {
          displayValue = formatPercent(entry.value);
        }

        return (
          <div key={key} className="portfolio-performance-tooltip-row" style={{ color }}>
            <span
              className="portfolio-performance-tooltip-dot"
              style={{ backgroundColor: color }}
            />
            <span>
              {entry.name}: {displayValue}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function PortfolioPerformanceChart({ positions }) {
  const { data, loading, error } = usePortfolioPerformance(positions);

  if (loading) {
    return (
      <section className="section-card portfolio-performance-card premium-performance-card">
        <div className="portfolio-performance-header">
          <div>
            <p className="section-kicker">Performance Tracker</p>
            <h2>Portfolio Performance</h2>
            <p className="chart-subtitle">
              Portfolio growth vs invested amount and benchmarks
            </p>
          </div>
        </div>

        <div className="portfolio-performance-loading">
          <LoadingSpinner text="Loading portfolio performance..." />
        </div>
      </section>
    );
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (!data || !Array.isArray(data.points) || data.points.length === 0) {
    return (
      <section className="section-card portfolio-performance-card premium-performance-card">
        <div className="portfolio-performance-header">
          <div>
            <p className="section-kicker">Performance Tracker</p>
            <h2>Portfolio Performance</h2>
            <p className="chart-subtitle">No performance data available yet.</p>
          </div>
        </div>
      </section>
    );
  }

  const chartData = enrichChartData(data.points);
  const summary = getPerformanceSummary(chartData);
  const pnlClass =
    summary.pnlValue > 0
      ? "positive"
      : summary.pnlValue < 0
      ? "negative"
      : "neutral";

  return (
    <section className="section-card portfolio-performance-card premium-performance-card">
      <div className="portfolio-performance-header premium-performance-header">
        <div>
          <p className="section-kicker">Performance Tracker</p>
          <h2>Portfolio Performance</h2>
          <p className="chart-subtitle">
            Portfolio growth vs invested amount and benchmark momentum
          </p>
        </div>

        <div className="portfolio-performance-hero-stats">
          <div className="portfolio-performance-stat-card">
            <span className="portfolio-performance-stat-label">Current Value</span>
            <strong className="portfolio-performance-stat-value">
              {formatCurrency(summary.latestPortfolioValue)}
            </strong>
          </div>

          <div className="portfolio-performance-stat-card">
            <span className="portfolio-performance-stat-label">Net P&amp;L</span>
            <strong className={`portfolio-performance-stat-value ${pnlClass}`}>
              {summary.pnlValue > 0 ? "+" : ""}
              {formatCurrency(summary.pnlValue)}
            </strong>
            <span className={`portfolio-performance-stat-sub ${pnlClass}`}>
              {summary.pnlPercent > 0 ? "+" : ""}
              {formatPercent(summary.pnlPercent)}
            </span>
          </div>
        </div>
      </div>

      <div className={`performance-insight-bar ${pnlClass}`}>
        <span>
          {summary.pnlValue > 0
            ? "Your portfolio is outperforming capital deployed."
            : summary.pnlValue < 0
            ? "Your portfolio is underperforming capital deployed."
            : "Your portfolio is moving in line with capital deployed."}
        </span>
      </div>

      <div className="portfolio-performance-chart-shell">
        <div className="portfolio-performance-chart-meta">
          <div className="portfolio-performance-chart-chip">
            <span className="portfolio-performance-chip-dot portfolio-chip-blue" />
            Portfolio vs capital deployed
          </div>
          <div className="portfolio-performance-chart-chip">
            <span className="portfolio-performance-chip-dot portfolio-chip-green" />
            Benchmark comparison
          </div>
        </div>

        <div className="portfolio-performance-chart-frame">
          <ResponsiveContainer width="100%" height={430}>
            <ComposedChart
              data={chartData}
              margin={{ top: 10, right: 18, left: 6, bottom: 10 }}
            >
              <defs>
                <linearGradient id="portfolioProfitFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(34, 197, 94, 0.34)" />
                  <stop offset="100%" stopColor="rgba(34, 197, 94, 0.05)" />
                </linearGradient>
                <linearGradient id="portfolioLossFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(239, 68, 68, 0.26)" />
                  <stop offset="100%" stopColor="rgba(239, 68, 68, 0.04)" />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(148,163,184,0.10)"
                vertical={true}
                horizontal={true}
              />

              <XAxis
                dataKey="date"
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={{ stroke: "rgba(148,163,184,0.12)" }}
                tickLine={{ stroke: "rgba(148,163,184,0.12)" }}
                minTickGap={24}
              />

              <YAxis
                yAxisId="money"
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={{ stroke: "rgba(148,163,184,0.12)" }}
                tickLine={{ stroke: "rgba(148,163,184,0.12)" }}
                tickFormatter={(value) => formatCompactCurrency(value)}
                width={76}
              />

              <YAxis
                yAxisId="percent"
                orientation="right"
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={{ stroke: "rgba(148,163,184,0.12)" }}
                tickLine={{ stroke: "rgba(148,163,184,0.12)" }}
                tickFormatter={(value) => `${value}%`}
                width={60}
              />

              <Tooltip content={<CustomTooltip />} />

              <Legend
                wrapperStyle={{
                  paddingTop: "18px",
                }}
                iconSize={9}
              />

              <Area
                yAxisId="money"
                type="monotone"
                dataKey="invested_value"
                stackId="portfolio-band"
                stroke="none"
                fill="transparent"
                legendType="none"
                isAnimationActive={false}
                activeDot={false}
              />

              <Area
                yAxisId="money"
                type="monotone"
                dataKey="profit_band"
                stackId="portfolio-band"
                stroke="none"
                fill="url(#portfolioProfitFill)"
                legendType="none"
                isAnimationActive={false}
                activeDot={false}
                connectNulls
              />

              <Area
                yAxisId="money"
                type="monotone"
                dataKey="loss_band"
                stackId="portfolio-band"
                stroke="none"
                fill="url(#portfolioLossFill)"
                legendType="none"
                isAnimationActive={false}
                activeDot={false}
                connectNulls
              />

              <Line
                yAxisId="money"
                type="monotone"
                dataKey="portfolio_value"
                stroke="#60a5fa"
                strokeWidth={3.2}
                dot={false}
                activeDot={{ r: 4 }}
                name="Portfolio Value"
              />

              <Line
                yAxisId="money"
                type="monotone"
                dataKey="invested_value"
                stroke="#94a3b8"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                name="Invested"
              />

              <Line
                yAxisId="percent"
                type="monotone"
                dataKey="nifty_return"
                stroke="#22c55e"
                strokeWidth={2.2}
                dot={false}
                name="NIFTY 50"
              />

              <Line
                yAxisId="percent"
                type="monotone"
                dataKey="sensex_return"
                stroke="#f59e0b"
                strokeWidth={2.2}
                dot={false}
                name="SENSEX"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

export default PortfolioPerformanceChart;