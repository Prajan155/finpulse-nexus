import { useMemo } from "react";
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

  const get = (key) => payload.find((p) => p.dataKey === key);
  const portfolio = get("portfolio_value");
  const invested = get("invested_value");
  const nifty = get("nifty_return");
  const sensex = get("sensex_return");

  return (
    <div className="performance-tooltip-box premium-performance-tooltip-box">
      <div className="tooltip-date">{label}</div>

      {portfolio && (
        <div className="tooltip-row portfolio">
          <span className="tooltip-label">Portfolio</span>
          <span className="tooltip-value">
            {formatCurrency(portfolio.value)}
          </span>
        </div>
      )}

      {invested && (
        <div className="tooltip-row invested">
          <span className="tooltip-label">Invested</span>
          <span className="tooltip-value">
            {formatCurrency(invested.value)}
          </span>
        </div>
      )}

      {nifty && (
        <div className="tooltip-row nifty">
          <span className="tooltip-label">NIFTY 50</span>
          <span className="tooltip-value">{formatPercent(nifty.value)}</span>
        </div>
      )}

      {sensex && (
        <div className="tooltip-row sensex">
          <span className="tooltip-label">SENSEX</span>
          <span className="tooltip-value">{formatPercent(sensex.value)}</span>
        </div>
      )}
    </div>
  );
}

function PortfolioPerformanceChart({ positions }) {
  const { data, loading, error } = usePortfolioPerformance(positions);

  const chartData = useMemo(() => enrichChartData(data?.points || []), [data]);
  const summary = useMemo(() => getPerformanceSummary(chartData), [chartData]);

  const pnlClass =
    summary.pnlValue > 0
      ? "positive"
      : summary.pnlValue < 0
      ? "negative"
      : "neutral";

  if (loading && !chartData.length) {
    return (
      <section className="section-card portfolio-performance-card premium-performance-card premium-performance-card-v2">
        <div className="portfolio-performance-header premium-performance-header premium-performance-header-v2">
          <div>
            <p className="section-kicker firepulse-kicker">
              Performance Engine
            </p>
            <h2 className="firepulse-title">Portfolio Performance</h2>
            <p className="chart-subtitle">
              Real-time portfolio growth vs capital deployed
            </p>
          </div>
        </div>

        <div className="chart-skeleton premium-chart-skeleton" />
      </section>
    );
  }

  if (error) return <ErrorMessage message={error} />;

  if (!data || !Array.isArray(data.points) || data.points.length === 0) {
    return (
      <section className="section-card portfolio-performance-card premium-performance-card premium-performance-card-v2">
        <div className="portfolio-performance-header premium-performance-header premium-performance-header-v2">
          <div>
            <p className="section-kicker firepulse-kicker">
              Performance Engine
            </p>
            <h2 className="firepulse-title">Portfolio Performance</h2>
            <p className="chart-subtitle">
              No performance data available yet.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-card portfolio-performance-card premium-performance-card premium-performance-card-v2">
      <div className="portfolio-performance-header premium-performance-header premium-performance-header-v2">
        <div className="portfolio-performance-title-wrap">
          <p className="section-kicker firepulse-kicker">Performance Engine</p>
          <h2 className="firepulse-title">Portfolio Performance</h2>
          <p className="chart-subtitle">
            Real-time portfolio growth vs capital deployed and benchmark momentum
          </p>
        </div>

        <div className="performance-top-metrics enhanced performance-top-metrics-v2">
          <div className="performance-metric-card">
            <span>Current Value</span>
            <strong>{formatCurrency(summary.latestPortfolioValue)}</strong>
          </div>

          <div className="performance-metric-card">
            <span>Net P&amp;L</span>
            <strong className={pnlClass}>
              {summary.pnlValue > 0 ? "+" : ""}
              {formatCurrency(summary.pnlValue)}
            </strong>
          </div>

          <div className="performance-metric-card">
            <span>Return</span>
            <strong className={pnlClass}>
              {summary.pnlPercent > 0 ? "+" : ""}
              {formatPercent(summary.pnlPercent)}
            </strong>
          </div>
        </div>
      </div>

      <div className={`performance-insight-bar ${pnlClass} performance-insight-bar-v2`}>
        <span>
          {summary.pnlValue > 0
            ? "🔥 Your portfolio is outperforming deployed capital with healthy momentum."
            : summary.pnlValue < 0
            ? "⚠️ Your portfolio is trailing deployed capital. Review laggards and rebalance conviction."
            : "Portfolio is currently moving in line with deployed capital."}
        </span>
      </div>

      <div className="portfolio-performance-chart-shell premium-performance-shell">
        <div className="portfolio-performance-chart-meta premium-performance-meta">
          <div className="portfolio-performance-chart-chip">
            <span className="portfolio-performance-chip-dot portfolio-chip-blue" />
            Portfolio vs Invested Capital
          </div>
          <div className="portfolio-performance-chart-chip">
            <span className="portfolio-performance-chip-dot portfolio-chip-green" />
            NIFTY / SENSEX Comparison
          </div>
        </div>

        <div className="portfolio-performance-chart-frame premium-performance-frame">
          <ResponsiveContainer width="100%" height={430}>
            <ComposedChart
              data={chartData}
              margin={{ top: 10, right: 18, left: 6, bottom: 10 }}
            >
              <defs>
                <linearGradient
                  id="portfolioProfitFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="rgba(34, 197, 94, 0.34)" />
                  <stop offset="100%" stopColor="rgba(34, 197, 94, 0.05)" />
                </linearGradient>

                <linearGradient
                  id="portfolioLossFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="rgba(239, 68, 68, 0.26)" />
                  <stop offset="100%" stopColor="rgba(239, 68, 68, 0.04)" />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(148,163,184,0.10)"
                vertical
                horizontal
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
              <Legend wrapperStyle={{ paddingTop: "18px" }} iconSize={9} />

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
                stroke="#3b82f6"
                strokeWidth={3.5}
                dot={false}
                activeDot={{ r: 5 }}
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
                strokeWidth={2.4}
                dot={false}
                name="NIFTY 50"
              />

              <Line
                yAxisId="percent"
                type="monotone"
                dataKey="sensex_return"
                stroke="#f59e0b"
                strokeWidth={2.4}
                dot={false}
                name="SENSEX"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="performance-ai-insight premium-performance-ai-insight">
          <strong>FirePulse Insight:</strong>{" "}
          {summary.pnlValue > 0
            ? "Portfolio momentum is constructive. Let winners run, but monitor concentration."
            : summary.pnlValue < 0
            ? "Performance needs optimization. Recheck weak holdings and sector overweight."
            : "Performance is balanced for now. Watch for breakout or deterioration signals."}
        </div>
      </div>
    </section>
  );
}

export default PortfolioPerformanceChart;