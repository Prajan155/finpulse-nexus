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

const RANGE_OPTIONS = [
  { value: "1mo", label: "1M" },
  { value: "3mo", label: "3M" },
  { value: "6mo", label: "6M" },
  { value: "1y", label: "1Y" },
  { value: "2y", label: "2Y" },
  { value: "5y", label: "5Y" },
];

function normalizeHistory(history = [], symbols = []) {
  const byDate = new Map();

  history.forEach((item) => {
    const date = String(item?.date || "").slice(0, 10);
    if (!date) return;

    if (!byDate.has(date)) {
      const baseRow = { date };
      symbols.forEach((symbol) => {
        baseRow[symbol] = null;
      });
      byDate.set(date, baseRow);
    }

    const row = byDate.get(date);
    symbols.forEach((symbol) => {
      const rawValue = item?.values?.[symbol];
      const num = Number(rawValue);

      if (rawValue != null && Number.isFinite(num)) {
        row[symbol] = num;
      }
    });
  });

  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

function buildActualChartRows(history = [], symbols = []) {
  return normalizeHistory(history, symbols);
}

function buildNormalizedChartRows(history = [], symbols = []) {
  const rows = normalizeHistory(history, symbols);
  if (!rows.length) return [];

  const basePrices = {};
  symbols.forEach((symbol) => {
    const firstRow = rows.find((row) => row[symbol] != null);
    basePrices[symbol] = firstRow?.[symbol] ?? null;
  });

  return rows.map((row) => {
    const normalizedRow = { date: row.date };

    symbols.forEach((symbol) => {
      const value = row[symbol];
      const base = basePrices[symbol];
      normalizedRow[symbol] =
        value != null && base != null && base !== 0 ? (value / base) * 100 : null;
    });

    return normalizedRow;
  });
}

function buildPerformanceMap(normalizedData = [], symbols = []) {
  if (!normalizedData.length) return {};

  const performance = {};

  symbols.forEach((symbol) => {
    const firstPoint = normalizedData.find((row) => row[symbol] != null);
    const lastPoint = [...normalizedData].reverse().find((row) => row[symbol] != null);

    if (!firstPoint || !lastPoint) {
      performance[symbol] = 0;
      return;
    }

    const firstValue = firstPoint[symbol];
    const lastValue = lastPoint[symbol];

    performance[symbol] =
      firstValue != null && firstValue !== 0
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
    if ((performanceMap[symbol] ?? -Infinity) > (performanceMap[bestSymbol] ?? -Infinity)) {
      bestSymbol = symbol;
    }

    if ((performanceMap[symbol] ?? Infinity) < (performanceMap[worstSymbol] ?? Infinity)) {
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

function getSymbolCurrency(symbol, currencyBySymbol = {}, fallbackCurrency = "USD") {
  return currencyBySymbol?.[symbol] || fallbackCurrency;
}

function formatMixedCurrencyAxis(value) {
  if (value == null || Number.isNaN(value)) return "";
  return Number(value).toFixed(0);
}

function getActualSeries(history = [], symbol) {
  return normalizeHistory(history, [symbol])
    .map((item) => item?.[symbol])
    .filter((value) => value != null && Number.isFinite(Number(value)))
    .map(Number);
}

function getDailyReturns(series = []) {
  const returns = [];

  for (let i = 1; i < series.length; i += 1) {
    const prev = series[i - 1];
    const curr = series[i];

    if (prev != null && prev !== 0 && curr != null) {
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

    const safetyScore = clamp(100 - volatility * 8 + maxDrawdown * 1.2, 0, 100);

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

  const volatilityList = symbols.map((symbol) => analytics[symbol]?.volatility ?? 0);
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
    headline = `${winner} led the group with ${formatReturn(winnerReturn)} over the selected period.`;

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

function getToneStyles(tone) {
  if (tone === "positive") {
    return {
      badgeColor: "#7dd3fc",
      badgeBg:
        "linear-gradient(135deg, rgba(59,130,246,0.18), rgba(14,165,233,0.14))",
      badgeBorder: "1px solid rgba(125,211,252,0.18)",
      valueColor: "#e0f2fe",
      glow: "0 14px 30px rgba(37,99,235,0.12)",
    };
  }

  if (tone === "negative") {
    return {
      badgeColor: "#fdba74",
      badgeBg:
        "linear-gradient(135deg, rgba(249,115,22,0.18), rgba(251,146,60,0.10))",
      badgeBorder: "1px solid rgba(251,146,60,0.18)",
      valueColor: "#ffedd5",
      glow: "0 14px 30px rgba(249,115,22,0.12)",
    };
  }

  return {
    badgeColor: "#c4b5fd",
    badgeBg:
      "linear-gradient(135deg, rgba(99,102,241,0.18), rgba(59,130,246,0.10))",
    badgeBorder: "1px solid rgba(165,180,252,0.18)",
    valueColor: "#eef2ff",
    glow: "0 14px 30px rgba(99,102,241,0.10)",
  };
}

function CompareDecisionSummary({ insight, confidence }) {
  if (!insight || !confidence) return null;

  const confidenceStyles = getToneStyles(confidence.tone);

  const summaryCards = [
    {
      label: "Best for growth",
      value: insight.growthPick,
      tone: "positive",
      description: "",
    },
    {
      label: "Best for stability",
      value: insight.stabilityPick,
      tone: "neutral",
      description: "",
    },
    {
      label: "Watch out",
      value: insight.cautionPick,
      tone: "negative",
      description: "",
    },
    {
      label: "Confidence",
      value: confidence.label,
      tone: confidence.tone,
      description: confidence.description,
      customStyles: confidenceStyles,
    },
  ];

  return (
    <div
      className="compare-decision-summary"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gap: "14px",
        marginTop: "18px",
      }}
    >
      {summaryCards.map((card) => {
        const styles = card.customStyles || getToneStyles(card.tone);

        return (
          <div
            key={card.label}
            className="compare-decision-card"
            style={{
              position: "relative",
              overflow: "hidden",
              minHeight: card.description ? "132px" : "108px",
              padding: "16px 16px 14px",
              borderRadius: "18px",
              background:
                "linear-gradient(180deg, rgba(12,28,58,0.96), rgba(9,20,44,0.98))",
              border: "1px solid rgba(96,165,250,0.10)",
              boxShadow:
                "0 14px 28px rgba(2,6,23,0.22), inset 0 1px 0 rgba(255,255,255,0.04)",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: "-24px",
                right: "-10px",
                width: "88px",
                height: "88px",
                borderRadius: "50%",
                background:
                  card.tone === "negative"
                    ? "radial-gradient(circle, rgba(249,115,22,0.16), transparent 68%)"
                    : "radial-gradient(circle, rgba(59,130,246,0.16), transparent 68%)",
                filter: "blur(10px)",
                pointerEvents: "none",
              }}
            />

            <div
              className="compare-decision-label"
              style={{
                position: "relative",
                zIndex: 1,
                fontSize: "0.98rem",
                fontWeight: 700,
                color: "#f8fafc",
                marginBottom: "10px",
              }}
            >
              {card.label}
            </div>

            <div
              className={`compare-decision-value ${card.tone}`}
              style={{
                position: "relative",
                zIndex: 1,
                display: "inline-flex",
                alignItems: "center",
                maxWidth: "100%",
                padding: "7px 12px",
                borderRadius: "999px",
                color: styles.badgeColor,
                background: styles.badgeBg,
                border: styles.badgeBorder,
                boxShadow: styles.glow,
                fontWeight: 800,
                fontSize: "1rem",
                marginBottom: card.description ? "12px" : "0",
                wordBreak: "break-word",
              }}
            >
              {card.value}
            </div>

            {card.description ? (
              <p
                style={{
                  position: "relative",
                  zIndex: 1,
                  margin: 0,
                  color: "rgba(226,232,240,0.92)",
                  lineHeight: 1.7,
                  fontSize: "0.97rem",
                }}
              >
                {card.description}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function CompareInsightLayer({ insight, confidence }) {
  if (!insight) return null;

  return (
    <div
      className="compare-ai-insight-panel"
      style={{
        position: "relative",
        overflow: "hidden",
        marginTop: "18px",
        marginBottom: "18px",
        padding: "20px",
        borderRadius: "24px",
        background:
          "radial-gradient(circle at top left, rgba(249,115,22,0.14), transparent 22%), radial-gradient(circle at top right, rgba(59,130,246,0.18), transparent 26%), linear-gradient(135deg, rgba(7,22,51,0.98), rgba(8,25,57,0.98) 45%, rgba(7,19,43,0.98))",
        border: "1px solid rgba(96,165,250,0.14)",
        boxShadow:
          "0 20px 40px rgba(2, 6, 23, 0.30), inset 0 1px 0 rgba(255,255,255,0.04)",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-36px",
          left: "-18px",
          width: "140px",
          height: "140px",
          background:
            "radial-gradient(circle, rgba(249,115,22,0.18), transparent 64%)",
          filter: "blur(14px)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "-40px",
          right: "-24px",
          width: "180px",
          height: "180px",
          background:
            "radial-gradient(circle, rgba(59,130,246,0.20), transparent 66%)",
          filter: "blur(16px)",
          pointerEvents: "none",
        }}
      />

      <div
        className="compare-ai-insight-header"
        style={{
          position: "relative",
          zIndex: 1,
          marginBottom: "16px",
        }}
      >
        <div
          className="compare-ai-badge"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 14px",
            borderRadius: "999px",
            background:
              "linear-gradient(135deg, rgba(30,64,175,0.38), rgba(249,115,22,0.18))",
            color: "#dbeafe",
            border: "1px solid rgba(96,165,250,0.16)",
            fontWeight: 800,
            fontSize: "0.9rem",
            marginBottom: "12px",
          }}
        >
          FirePulse AI Insight
        </div>

        <div
          className="compare-ai-headline"
          style={{
            fontSize: "1.42rem",
            fontWeight: 800,
            lineHeight: 1.25,
            color: "#f8fbff",
            marginBottom: "8px",
          }}
        >
          {insight.headline}
        </div>

        <p
          style={{
            margin: 0,
            color: "rgba(226,232,240,0.94)",
            lineHeight: 1.75,
            fontSize: "1rem",
            maxWidth: "900px",
          }}
        >
          {insight.recommendation}
        </p>
      </div>

      <div
        className="compare-ai-insight-grid"
        style={{
          position: "relative",
          zIndex: 1,
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: "14px",
        }}
      >
        {insight.cards.map((card) => {
          const styles = getToneStyles(card.tone);

          return (
            <div
              key={card.label}
              className="compare-ai-insight-card"
              style={{
                position: "relative",
                overflow: "hidden",
                padding: "16px",
                borderRadius: "18px",
                background:
                  "linear-gradient(180deg, rgba(14,31,66,0.92), rgba(10,23,49,0.98))",
                border: "1px solid rgba(96,165,250,0.10)",
                boxShadow:
                  "0 14px 30px rgba(2,6,23,0.22), inset 0 1px 0 rgba(255,255,255,0.03)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "-22px",
                  right: "-10px",
                  width: "82px",
                  height: "82px",
                  borderRadius: "50%",
                  background:
                    card.tone === "negative"
                      ? "radial-gradient(circle, rgba(249,115,22,0.16), transparent 68%)"
                      : "radial-gradient(circle, rgba(59,130,246,0.18), transparent 68%)",
                  filter: "blur(10px)",
                  pointerEvents: "none",
                }}
              />

              <div
                className="compare-ai-insight-label"
                style={{
                  position: "relative",
                  zIndex: 1,
                  fontSize: "0.92rem",
                  fontWeight: 700,
                  color: "#f8fafc",
                  marginBottom: "10px",
                }}
              >
                {card.label}
              </div>

              <div
                className="compare-ai-insight-main compare-ai-insight-main-stacked"
                style={{
                  position: "relative",
                  zIndex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  marginBottom: "10px",
                }}
              >
                <span
                  className="compare-ai-insight-symbol"
                  style={{
                    display: "inline-flex",
                    alignSelf: "flex-start",
                    maxWidth: "100%",
                    padding: "7px 12px",
                    borderRadius: "999px",
                    color: styles.badgeColor,
                    background: styles.badgeBg,
                    border: styles.badgeBorder,
                    boxShadow: styles.glow,
                    fontWeight: 800,
                    fontSize: "0.96rem",
                    wordBreak: "break-word",
                  }}
                >
                  {card.symbol}
                </span>

                <strong
                  className={`compare-ai-insight-value ${card.tone}`}
                  style={{
                    fontSize: "1.22rem",
                    lineHeight: 1.2,
                    color: styles.valueColor,
                    fontWeight: 800,
                  }}
                >
                  {card.value}
                </strong>
              </div>

              <p
                style={{
                  position: "relative",
                  zIndex: 1,
                  margin: 0,
                  color: "rgba(226,232,240,0.92)",
                  lineHeight: 1.68,
                  fontSize: "0.96rem",
                }}
              >
                {card.description}
              </p>
            </div>
          );
        })}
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
                  <td className={item.maxDrawdown < -10 ? "negative" : "neutral"}>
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
          const pctReturn = mode === "normalized" && value != null ? value - 100 : null;
          const symbolCurrency = getSymbolCurrency(
            symbol,
            currencyBySymbol,
            fallbackCurrency
          );

          return (
            <div key={entry.dataKey} className="compare-tooltip-item">
              <span className="compare-tooltip-symbol" style={{ color: entry.color }}>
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
                      pctReturn > 0 ? "positive" : pctReturn < 0 ? "negative" : "neutral"
                    }
                  >
                    {pctReturn != null ? formatReturn(pctReturn) : "N/A"}
                  </small>
                )}

                {mode === "actual" && <small className="neutral">{symbolCurrency}</small>}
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
  range = "3mo",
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

  const chartData = mode === "normalized" ? normalizedChartData : actualChartData;
  const filteredChartData = useMemo(
    () =>
      chartData.filter((row) =>
        symbols.some((symbol) => row[symbol] != null && Number.isFinite(Number(row[symbol])))
      ),
    [chartData, symbols]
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

  const yDomain = useMemo(() => {
    const values = filteredChartData.flatMap((row) =>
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
  }, [filteredChartData, symbols, mode]);

  return (
    <section className="section-card compare-chart-card premium-compare-chart-card">
      <div className="section-header-row compare-chart-header">
        <div>
          <div className="section-kicker">Performance View</div>
          <h3>Relative Price Performance</h3>
          <p>
            Switch between normalized growth and actual price movement across the selected period.
          </p>
        </div>

        <div className="compare-chart-controls">
          <div className="compare-range-toggle">
            {RANGE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`compare-range-btn ${range === option.value ? "active" : ""}`}
                onClick={() => onRangeChange?.(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="compare-chart-toggle">
            <button
              type="button"
              className={`compare-toggle-btn ${mode === "normalized" ? "active" : ""}`}
              onClick={() => setMode("normalized")}
            >
              Normalized
            </button>
            <button
              type="button"
              className={`compare-toggle-btn ${mode === "actual" ? "active" : ""} ${
                hasMultipleCurrencies ? "disabled" : ""
              }`}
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
          Mixed currencies detected — switched to normalized view for accurate comparison.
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

      <div className="compare-chart-wrap premium-chart-wrap glow-chart">
        <ResponsiveContainer width="100%" height={340}>
          <LineChart data={filteredChartData}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
            <XAxis dataKey="date" minTickGap={28} tickLine={false} axisLine={false} />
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
                value: mode === "normalized" ? "Normalized (Base 100)" : "Actual Price",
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
              wrapperStyle={{display: "none"}}
            />

            {symbols.map((symbol, index) => {
              const isBest = symbol === bestSymbol;
              const isWorst = symbol === worstSymbol;

              return (
                <Line
                  key={symbol}
                  type="monotone"
                  dataKey={symbol}
                  connectNulls
                  stroke={LINE_CONFIGS[index % LINE_CONFIGS.length].stroke}
                  strokeWidth={isBest ? 4 : 2.5}
                  strokeOpacity={isWorst ? 0.35 : 1}
                  strokeDasharray={isWorst ? "4 4" : "0"}
                  dot={false}
                  activeDot={{
                    r: isBest ? 7 : 5,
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