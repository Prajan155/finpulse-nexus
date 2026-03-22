import { useEffect, useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

const LINE_CONFIGS = [
  { stroke: "#38bdf8" },
  { stroke: "#818cf8" },
  { stroke: "#f97316" },
  { stroke: "#a855f7" },
  { stroke: "#22c55e" },
  { stroke: "#ef4444" },
];

const RANGE_OPTIONS = ["1M", "3M", "6M", "1Y"];

function buildActualChartRows(history = [], symbols = []) {
  return history.map((item) => {
    const row = { date: item.date?.slice(0, 10) || "" };

    symbols.forEach((symbol) => {
      row[symbol] = item.values?.[symbol] ?? null;
    });

    return row;
  });
}

function buildNormalizedChartRows(history = [], symbols = []) {
  if (!history.length) return [];

  const basePrices = {};

  history.forEach((item) => {
    symbols.forEach((symbol) => {
      const value = item.values?.[symbol];
      if (value != null && basePrices[symbol] == null) {
        basePrices[symbol] = value;
      }
    });
  });

  return history.map((item) => {
    const row = { date: item.date?.slice(0, 10) || "" };

    symbols.forEach((symbol) => {
      const value = item.values?.[symbol];
      const base = basePrices[symbol];

      row[symbol] = value != null && base ? (value / base) * 100 : null;
    });

    return row;
  });
}

function buildPerformanceMap(normalizedData = [], symbols = []) {
  if (!normalizedData.length) return {};

  const performance = {};

  symbols.forEach((symbol) => {
    const firstPoint = normalizedData.find((row) => row[symbol] != null);
    const lastPoint = [...normalizedData]
      .reverse()
      .find((row) => row[symbol] != null);

    if (!firstPoint || !lastPoint) {
      performance[symbol] = 0;
      return;
    }

    const firstValue = firstPoint[symbol];
    const lastValue = lastPoint[symbol];

    performance[symbol] = firstValue
      ? ((lastValue - firstValue) / firstValue) * 100
      : 0;
  });

  return performance;
}

function getBestAndWorstSymbols(performanceMap = {}, symbols = []) {
  if (!symbols.length) return { bestSymbol: null, worstSymbol: null };

  let bestSymbol = symbols[0];
  let worstSymbol = symbols[0];

  symbols.forEach((symbol) => {
    if (
      (performanceMap[symbol] ?? -Infinity) >
      (performanceMap[bestSymbol] ?? -Infinity)
    ) {
      bestSymbol = symbol;
    }

    if (
      (performanceMap[symbol] ?? Infinity) <
      (performanceMap[worstSymbol] ?? Infinity)
    ) {
      worstSymbol = symbol;
    }
  });

  return { bestSymbol, worstSymbol };
}

function formatReturn(value) {
  if (value == null || Number.isNaN(value)) return "0.00%";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

function formatNumber(value) {
  if (value == null || Number.isNaN(value)) return "N/A";
  return Number(value).toFixed(2);
}

function formatMetric(value, suffix = "") {
  if (value == null || Number.isNaN(value)) return "N/A";
  return `${Number(value).toFixed(2)}${suffix}`;
}

function formatCurrency(value, currency = "USD") {
  if (value == null || Number.isNaN(value)) return "N/A";

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(value));
  } catch {
    return `${currency} ${Number(value).toFixed(2)}`;
  }
}

function getSymbolCurrency(
  symbol,
  currencyBySymbol = {},
  fallbackCurrency = "USD"
) {
  return currencyBySymbol?.[symbol] || fallbackCurrency;
}

function formatMixedCurrencyAxis(value) {
  if (value == null || Number.isNaN(value)) return "";
  return Number(value).toFixed(0);
}

function getActualSeries(history = [], symbol) {
  return history
    .map((item) => item.values?.[symbol])
    .filter((value) => value != null && Number.isFinite(Number(value)))
    .map(Number);
}

function getDailyReturns(series = []) {
  const returns = [];

  for (let i = 1; i < series.length; i += 1) {
    const prev = series[i - 1];
    const curr = series[i];

    if (prev && curr != null) {
      returns.push((curr - prev) / prev);
    }
  }

  return returns;
}

function getStdDev(values = []) {
  if (!values.length) return 0;

  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance =
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;

  return Math.sqrt(variance);
}

function getMaxDrawdown(series = []) {
  if (!series.length) return 0;

  let peak = series[0];
  let maxDrawdown = 0;

  series.forEach((value) => {
    if (value > peak) peak = value;
    const drawdown = peak ? ((value - peak) / peak) * 100 : 0;
    if (drawdown < maxDrawdown) {
      maxDrawdown = drawdown;
    }
  });

  return maxDrawdown;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function buildSymbolAnalytics(history = [], symbols = [], performanceMap = {}) {
  const analytics = {};

  symbols.forEach((symbol) => {
    const series = getActualSeries(history, symbol);
    const dailyReturns = getDailyReturns(series);
    const volatility = getStdDev(dailyReturns) * 100;
    const maxDrawdown = getMaxDrawdown(series);
    const totalReturn = performanceMap[symbol] ?? 0;
    const points = series.length;

    const safetyScore = clamp(
      100 - volatility * 8 + maxDrawdown * 1.2,
      0,
      100
    );

    analytics[symbol] = {
      symbol,
      totalReturn,
      volatility,
      maxDrawdown,
      safetyScore,
      points,
      lastPrice: series.length ? series[series.length - 1] : null,
    };
  });

  return analytics;
}

function getTopByMetric(symbols = [], analytics = {}, metric, direction = "max") {
  if (!symbols.length) return null;

  return symbols.reduce((best, symbol) => {
    if (!best) return symbol;

    const currentValue = analytics[symbol]?.[metric] ?? 0;
    const bestValue = analytics[best]?.[metric] ?? 0;

    if (direction === "min") {
      return currentValue < bestValue ? symbol : best;
    }

    return currentValue > bestValue ? symbol : best;
  }, null);
}

function buildConfidenceSummary(symbols = [], analytics = {}) {
  if (!symbols.length) return null;

  const pointsList = symbols.map((symbol) => analytics[symbol]?.points ?? 0);
  const avgPoints =
    pointsList.reduce((sum, value) => sum + value, 0) / (pointsList.length || 1);

  const volatilityList = symbols.map(
    (symbol) => analytics[symbol]?.volatility ?? 0
  );
  const avgVolatility =
    volatilityList.reduce((sum, value) => sum + value, 0) /
    (volatilityList.length || 1);

  const returnList = symbols.map((symbol) => analytics[symbol]?.totalReturn ?? 0);
  const positiveCount = returnList.filter((value) => value > 0).length;
  const negativeCount = returnList.filter((value) => value < 0).length;

  let label = "Moderate confidence";
  let tone = "neutral";
  let description =
    "Signals are usable, but this comparison still benefits from added time and confirmation.";

  if (avgPoints >= 90 && avgVolatility <= 2.5) {
    label = "High confidence";
    tone = "positive";
    description =
      "This view is supported by a broader price window and relatively stable movement patterns.";
  } else if (avgPoints < 45 || avgVolatility > 4.5) {
    label = "Low confidence";
    tone = "negative";
    description =
      "Interpret carefully because the comparison is based on limited history or unstable price behavior.";
  }

  if (negativeCount === symbols.length) {
    description =
      "All selected stocks declined during this period, so this comparison is more useful for resilience ranking than bullish conviction.";
  } else if (positiveCount === symbols.length && avgVolatility <= 3) {
    description =
      "Most names participated positively, making relative strength comparisons more dependable.";
  }

  return {
    label,
    tone,
    avgPoints,
    avgVolatility,
    description,
  };
}

function buildInsightSummary(symbols = [], analytics = {}) {
  if (!symbols.length) return null;

  const winner = getTopByMetric(symbols, analytics, "totalReturn", "max");
  const laggard = getTopByMetric(symbols, analytics, "totalReturn", "min");
  const safest = getTopByMetric(symbols, analytics, "safetyScore", "max");
  const riskiest = getTopByMetric(symbols, analytics, "maxDrawdown", "min");

  if (!winner || !laggard || !safest || !riskiest) return null;

  const winnerReturn = analytics[winner]?.totalReturn ?? 0;
  const laggardReturn = analytics[laggard]?.totalReturn ?? 0;
  const safestVol = analytics[safest]?.volatility ?? 0;
  const drawdown = analytics[riskiest]?.maxDrawdown ?? 0;

  let headline = "";
  let recommendation = "";
  const growthPick = winner;
  const stabilityPick = safest;
  const cautionPick = riskiest;

  if (winnerReturn > 0) {
    headline = `${winner} led the group with ${formatReturn(
      winnerReturn
    )} over the selected period.`;

    if (winner === safest) {
      recommendation = `${winner} combined leadership with stability, making it the most balanced name in this comparison.`;
    } else {
      recommendation = `${winner} stands out for momentum, while ${safest} looks better suited for lower-volatility positioning.`;
    }
  } else {
    headline = "All selected stocks declined during this period.";
    recommendation = `${winner} held up best on a relative basis, while ${laggard} delivered the weakest relative performance.`;
  }

  return {
    headline,
    recommendation,
    growthPick,
    stabilityPick,
    cautionPick,
    cards: [
      {
        label: "Top Performer",
        symbol: winner,
        tone: winnerReturn > 0 ? "positive" : "neutral",
        value: formatReturn(winnerReturn),
        description:
          winnerReturn > 0
            ? "Highest return across the selected period."
            : "Least negative performance among selected stocks.",
      },
      {
        label: "Safest Trend",
        symbol: safest,
        tone: "neutral",
        value: `${safestVol.toFixed(2)}% vol`,
        description: "Lowest observed volatility.",
      },
      {
        label: "Lagging",
        symbol: laggard,
        tone: "negative",
        value: formatReturn(laggardReturn),
        description: "Weakest relative performance.",
      },
      {
        label: "Deepest Drawdown",
        symbol: riskiest,
        tone: "negative",
        value: `${drawdown.toFixed(2)}%`,
        description: "Largest peak-to-trough decline.",
      },
    ],
  };
}

function CompareDecisionSummary({ insight, confidence }) {
  if (!insight || !confidence) return null;

  return (
    <div className="compare-decision-summary">
      <div className="compare-decision-card">
        <div className="compare-decision-label">Best for growth</div>
        <div className="compare-decision-value positive">{insight.growthPick}</div>
      </div>

      <div className="compare-decision-card">
        <div className="compare-decision-label">Best for stability</div>
        <div className="compare-decision-value neutral">
          {insight.stabilityPick}
        </div>
      </div>

      <div className="compare-decision-card">
        <div className="compare-decision-label">Watch out</div>
        <div className="compare-decision-value negative">{insight.cautionPick}</div>
      </div>

      <div className="compare-decision-card">
        <div className="compare-decision-label">Confidence</div>
        <div className={`compare-decision-value ${confidence.tone}`}>
          {confidence.label}
        </div>
        <p>{confidence.description}</p>
      </div>
    </div>
  );
}

function CompareInsightLayer({ insight, confidence }) {
  if (!insight) return null;

  return (
    <div className="compare-ai-insight-panel">
      <div className="compare-ai-insight-header">
        <div className="compare-ai-badge">FirePulse AI Insight</div>
        <div className="compare-ai-headline">{insight.headline}</div>
        <p>{insight.recommendation}</p>
      </div>

      <div className="compare-ai-insight-grid">
        {insight.cards.map((card) => (
          <div key={card.label} className="compare-ai-insight-card">
            <div className="compare-ai-insight-label">{card.label}</div>
            <div className="compare-ai-insight-main compare-ai-insight-main-stacked">
              <span className="compare-ai-insight-symbol">{card.symbol}</span>
              <strong className={`compare-ai-insight-value ${card.tone}`}>
                {card.value}
              </strong>
            </div>
            <p>{card.description}</p>
          </div>
        ))}
      </div>

      <CompareDecisionSummary insight={insight} confidence={confidence} />
    </div>
  );
}

function CompareMetricsTable({
  symbols = [],
  analytics = {},
  currencyBySymbol = {},
  fallbackCurrency = "USD",
}) {
  if (!symbols.length) return null;

  return (
    <div className="compare-metrics-panel">
      <div className="compare-metrics-header">
        <div>
          <div className="section-kicker">Decision Metrics</div>
          <h4>Compare return, risk and resilience</h4>
        </div>
      </div>

      <div className="compare-metrics-table-wrap">
        <table className="compare-metrics-table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Last Price</th>
              <th>Return</th>
              <th>Volatility</th>
              <th>Drawdown</th>
              <th>Safety Score</th>
            </tr>
          </thead>
          <tbody>
            {symbols.map((symbol) => {
              const item = analytics[symbol] || {};
              const symbolCurrency = getSymbolCurrency(
                symbol,
                currencyBySymbol,
                fallbackCurrency
              );

              return (
                <tr key={symbol}>
                  <td>
                    <div className="compare-table-symbol-cell">
                      <span>{symbol}</span>
                      <small>{symbolCurrency}</small>
                    </div>
                  </td>
                  <td>{formatCurrency(item.lastPrice, symbolCurrency)}</td>
                  <td
                    className={
                      item.totalReturn > 0
                        ? "positive"
                        : item.totalReturn < 0
                        ? "negative"
                        : "neutral"
                    }
                  >
                    {formatReturn(item.totalReturn)}
                  </td>
                  <td>{formatMetric(item.volatility, "%")}</td>
                  <td
                    className={
                      item.maxDrawdown < -10 ? "negative" : "neutral"
                    }
                  >
                    {formatMetric(item.maxDrawdown, "%")}
                  </td>
                  <td>{formatMetric(item.safetyScore)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CustomTooltip({
  active,
  payload,
  label,
  mode,
  currencyBySymbol = {},
  fallbackCurrency = "USD",
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="compare-custom-tooltip premium-compare-tooltip">
      <div className="compare-tooltip-date">{label}</div>

      <div className="compare-tooltip-list">
        {payload.map((entry) => {
          const value = entry.value;
          const symbol = entry.dataKey;
          const pctReturn =
            mode === "normalized" && value != null ? value - 100 : null;
          const symbolCurrency = getSymbolCurrency(
            symbol,
            currencyBySymbol,
            fallbackCurrency
          );

          return (
            <div key={entry.dataKey} className="compare-tooltip-item">
              <span
                className="compare-tooltip-symbol"
                style={{ color: entry.color }}
              >
                {entry.dataKey}
              </span>

              <div className="compare-tooltip-values">
                <strong>
                  {mode === "normalized"
                    ? formatNumber(value)
                    : formatCurrency(value, symbolCurrency)}
                </strong>

                {mode === "normalized" && (
                  <small
                    className={
                      pctReturn > 0
                        ? "positive"
                        : pctReturn < 0
                        ? "negative"
                        : "neutral"
                    }
                  >
                    {pctReturn != null ? formatReturn(pctReturn) : "N/A"}
                  </small>
                )}

                {mode === "actual" && (
                  <small className="neutral">{symbolCurrency}</small>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CustomLegend({
  payload = [],
  performanceMap = {},
  bestSymbol,
  worstSymbol,
  mode,
  currencyBySymbol = {},
  fallbackCurrency = "USD",
}) {
  if (!payload.length) return null;

  return (
    <div className="compare-premium-legend">
      {payload.map((entry) => {
        const symbol = entry.value;
        const perf = performanceMap[symbol] ?? 0;
        const isBest = symbol === bestSymbol;
        const isWorst = symbol === worstSymbol;
        const symbolCurrency = getSymbolCurrency(
          symbol,
          currencyBySymbol,
          fallbackCurrency
        );

        return (
          <div
            key={symbol}
            className={[
              "compare-premium-legend-item",
              isBest ? "is-best" : "",
              isWorst ? "is-worst" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span
              className="compare-premium-legend-dot"
              style={{ backgroundColor: entry.color }}
            />
            <div className="compare-premium-legend-meta">
              <span className="compare-premium-legend-symbol">
                {symbol}
                {mode === "actual" && (
                  <small className="compare-premium-legend-currency">
                    {symbolCurrency}
                  </small>
                )}
              </span>
              <strong
                className={
                  perf > 0 ? "positive" : perf < 0 ? "negative" : "neutral"
                }
              >
                {formatReturn(perf)}
              </strong>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ComparePerformanceChart({
  history = [],
  symbols = [],
  currencyBySymbol = {},
  fallbackCurrency = "USD",
  range = "3M",
  onRangeChange,
}) {
  const [mode, setMode] = useState("normalized");

  const actualChartData = useMemo(
    () => buildActualChartRows(history, symbols),
    [history, symbols]
  );

  const normalizedChartData = useMemo(
    () => buildNormalizedChartRows(history, symbols),
    [history, symbols]
  );

  const performanceMap = useMemo(
    () => buildPerformanceMap(normalizedChartData, symbols),
    [normalizedChartData, symbols]
  );

  const analytics = useMemo(
    () => buildSymbolAnalytics(history, symbols, performanceMap),
    [history, symbols, performanceMap]
  );

  const insight = useMemo(
    () => buildInsightSummary(symbols, analytics),
    [symbols, analytics]
  );

  const confidence = useMemo(
    () => buildConfidenceSummary(symbols, analytics),
    [symbols, analytics]
  );

  const { bestSymbol, worstSymbol } = useMemo(
    () => getBestAndWorstSymbols(performanceMap, symbols),
    [performanceMap, symbols]
  );

  const hasMultipleCurrencies = useMemo(() => {
    const uniqueCurrencies = new Set(
      symbols.map((symbol) =>
        getSymbolCurrency(symbol, currencyBySymbol, fallbackCurrency)
      )
    );
    return uniqueCurrencies.size > 1;
  }, [symbols, currencyBySymbol, fallbackCurrency]);

  useEffect(() => {
    if (hasMultipleCurrencies && mode === "actual") {
      setMode("normalized");
    }
  }, [hasMultipleCurrencies, mode]);

  const chartData =
    mode === "normalized" ? normalizedChartData : actualChartData;

  const yDomain = useMemo(() => {
    const values = chartData.flatMap((row) =>
      symbols
        .map((symbol) => row[symbol])
        .filter((value) => value != null && Number.isFinite(Number(value)))
        .map(Number)
    );

    if (!values.length) {
      return mode === "normalized" ? [80, 120] : ["auto", "auto"];
    }

    const min = Math.min(...values);
    const max = Math.max(...values);

    if (mode === "normalized") {
      const padding = Math.max((max - min) * 0.35, 8);
      return [Math.max(0, Math.floor(min - padding)), Math.ceil(max + padding)];
    }

    const padding = Math.max((max - min) * 0.18, max * 0.05);
    return [Math.max(0, Math.floor(min - padding)), Math.ceil(max + padding)];
  }, [chartData, symbols, mode]);

  return (
    <section className="section-card compare-chart-card premium-compare-chart-card">
      <div className="section-header-row compare-chart-header">
        <div>
          <div className="section-kicker">Performance View</div>
          <h3>Relative Price Performance</h3>
          <p>
            Switch between normalized growth and actual price movement across
            the selected period.
          </p>
        </div>

        <div className="compare-chart-controls">
          <div className="compare-range-toggle">
            {RANGE_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={`compare-range-btn ${
                  range === option ? "active" : ""
                }`}
                onClick={() => onRangeChange?.(option)}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="compare-chart-toggle">
            <button
              type="button"
              className={`compare-toggle-btn ${
                mode === "normalized" ? "active" : ""
              }`}
              onClick={() => setMode("normalized")}
            >
              Normalized
            </button>
            <button
              type="button"
              className={`compare-toggle-btn ${
                mode === "actual" ? "active" : ""
              } ${hasMultipleCurrencies ? "disabled" : ""}`}
              onClick={() => {
                if (!hasMultipleCurrencies) {
                  setMode("actual");
                }
              }}
              disabled={hasMultipleCurrencies}
              title={
                hasMultipleCurrencies
                  ? "Actual Price is disabled for mixed-currency comparisons"
                  : "Show actual price"
              }
            >
              Actual Price
            </button>
          </div>
        </div>
      </div>

      {insight && (
        <div className="compare-verdict">
          <h3>FirePulse Verdict</h3>
          <p>
            {insight.growthPick} leads on momentum, {insight.stabilityPick} offers
            stability. Avoid overexposure to {insight.cautionPick}.
          </p>
        </div>
      )}

      <CompareInsightLayer insight={insight} confidence={confidence} />

      {hasMultipleCurrencies && (
        <div className="compare-warning">
          Mixed currencies detected — switched to normalized view for accurate
          comparison.
        </div>
      )}

      <div className="compare-performance-strip">
        {symbols.map((symbol) => {
          const perf = performanceMap[symbol] ?? 0;
          const isBest = symbol === bestSymbol;
          const symbolCurrency = getSymbolCurrency(
            symbol,
            currencyBySymbol,
            fallbackCurrency
          );

          return (
            <div
              key={symbol}
              className={`compare-performance-pill ${isBest ? "is-best" : ""}`}
            >
              <span className="compare-performance-pill-symbol">
                {symbol}
                {mode === "actual" && (
                  <small className="compare-performance-pill-currency">
                    {symbolCurrency}
                  </small>
                )}
              </span>
              <strong
                className={
                  perf > 0 ? "positive" : perf < 0 ? "negative" : "neutral"
                }
              >
                {formatReturn(perf)}
              </strong>
            </div>
          );
        })}
      </div>

      <div className="compare-chart-wrap premium-chart-wrap">
        <ResponsiveContainer width="100%" height={340}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.12} />

            <XAxis
              dataKey="date"
              minTickGap={28}
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              domain={yDomain}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) =>
                mode === "normalized"
                  ? `${Number(value).toFixed(0)}`
                  : formatMixedCurrencyAxis(value)
              }
              label={{
                value:
                  mode === "normalized"
                    ? "Normalized (Base 100)"
                    : "Actual Price",
                angle: -90,
                position: "insideLeft",
                offset: 10,
              }}
            />

            <Tooltip
              content={
                <CustomTooltip
                  mode={mode}
                  currencyBySymbol={currencyBySymbol}
                  fallbackCurrency={fallbackCurrency}
                />
              }
            />

            <Legend
              verticalAlign="top"
              align="right"
              content={
                <CustomLegend
                  performanceMap={performanceMap}
                  bestSymbol={bestSymbol}
                  worstSymbol={worstSymbol}
                  mode={mode}
                  currencyBySymbol={currencyBySymbol}
                  fallbackCurrency={fallbackCurrency}
                />
              }
            />

            {symbols.map((symbol, index) => {
              const isBest = symbol === bestSymbol;
              const isWorst = symbol === worstSymbol;

              return (
                <Line
                  key={symbol}
                  type="monotone"
                  dataKey={symbol}
                  stroke={LINE_CONFIGS[index % LINE_CONFIGS.length].stroke}
                  strokeWidth={isBest ? 3.5 : 2.5}
                  strokeOpacity={isWorst ? 0.45 : 1}
                  dot={false}
                  activeDot={{
                    r: isBest ? 6 : 5,
                    strokeWidth: 0,
                  }}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <CompareMetricsTable
        symbols={symbols}
        analytics={analytics}
        currencyBySymbol={currencyBySymbol}
        fallbackCurrency={fallbackCurrency}
      />
    </section>
  );
}

export default ComparePerformanceChart;