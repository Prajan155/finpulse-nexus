import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
} from "recharts";
import useStockHistory from "../../hooks/useStockHistory";
import useForecast from "../../hooks/useForecast";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import { formatCurrency } from "../../utils/currency";

function formatChartDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

function formatCompactNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "N/A";
  }

  return Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getForecastTone(lastClose, forecastClose) {
  const last = Number(lastClose);
  const forecast = Number(forecastClose);

  if (Number.isNaN(last) || Number.isNaN(forecast) || last === 0) {
    return {
      trend: "Neutral",
      tone: "neutral",
      changePercent: null,
      insight:
        "Forecast data is available, but the directional signal is not strong enough for a confident read.",
    };
  }

  const changePercent = ((forecast - last) / last) * 100;

  if (changePercent > 2) {
    return {
      trend: "Bullish",
      tone: "positive",
      changePercent,
      insight:
        "The projected path points to upward continuation, suggesting positive short-term momentum if the current structure holds.",
    };
  }

  if (changePercent < -2) {
    return {
      trend: "Bearish",
      tone: "negative",
      changePercent,
      insight:
        "The projected path leans lower, indicating possible near-term weakness and increased downside risk.",
    };
  }

  return {
    trend: "Sideways",
    tone: "neutral",
    changePercent,
    insight:
      "The model suggests a relatively stable price path with limited directional conviction over the forecast horizon.",
  };
}

function ForecastTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  const historicalPoint = payload.find((entry) => entry.dataKey === "historical");
  const forecastPoint = payload.find((entry) => entry.dataKey === "forecast");

  return (
    <div className="forecast-tooltip premium-tooltip ultra-chart-tooltip">
      <div className="tooltip-date">{formatChartDate(label)}</div>

      {historicalPoint && historicalPoint.value != null && (
        <div className="tooltip-row">
          <span>Historical</span>
          <strong>{formatCompactNumber(historicalPoint.value)}</strong>
        </div>
      )}

      {forecastPoint && forecastPoint.value != null && (
        <>
          <div className="tooltip-row">
            <span>Forecast</span>
            <strong>{formatCompactNumber(forecastPoint.value)}</strong>
          </div>
          <div className="tooltip-tag forecast">Projection</div>
        </>
      )}
    </div>
  );
}

function ForecastChart({ symbol }) {
  const {
    data: historyData,
    loading: historyLoading,
    error: historyError,
  } = useStockHistory(symbol, "1d", "6mo");

  const {
    data: forecastData,
    loading: forecastLoading,
    error: forecastError,
  } = useForecast(symbol);

  const loading = historyLoading || forecastLoading;
  const error = historyError || forecastError;

  const { chartData, forecastStart, meta } = useMemo(() => {
    const historyPointsRaw = Array.isArray(historyData)
      ? historyData
      : historyData?.points || [];

    const forecastPointsRaw = Array.isArray(forecastData?.points)
      ? forecastData.points
      : [];

    const historyPoints = historyPointsRaw
      .filter((point) => point?.date && point?.close != null)
      .map((point) => ({
        date: point.date,
        historical: Number(point.close),
        forecast: null,
      }));

    const lastHistoricalPoint =
      historyPoints.length > 0 ? historyPoints[historyPoints.length - 1] : null;

    const mappedForecastPoints = forecastPointsRaw
      .filter((point) => point?.date && point?.value != null)
      .map((point) => ({
        date: point.date,
        historical: null,
        forecast: Number(point.value),
      }));

    const bridgePoint =
      lastHistoricalPoint && mappedForecastPoints.length
        ? [
            {
              date: lastHistoricalPoint.date,
              historical: null,
              forecast: lastHistoricalPoint.historical,
            },
          ]
        : [];

    return {
      chartData: [...historyPoints, ...bridgePoint, ...mappedForecastPoints],
      forecastStart: mappedForecastPoints[0]?.date || "",
      meta: forecastData || {},
    };
  }, [historyData, forecastData]);

  const tone = getForecastTone(meta?.last_close, meta?.forecast_close);

  if (loading) {
    return <LoadingSpinner text="Loading forecast chart..." />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (!chartData.length) {
    return <ErrorMessage message="No historical or forecast data available." />;
  }

  return (
    <section className="section-card forecast-chart-card upgraded premium-forecast-chart-card ultra-forecast-chart-card">
      <div className="forecast-card-header premium-forecast-card-header forecast-header-v2 ultra-chart-header">
        <div className="forecast-header-left">
          <span className="section-kicker">Forward Projection</span>
          <h2 className="forecast-title">Historical + Forecast</h2>
          <p className="forecast-subtitle">
            6-month price history with {meta?.horizon_days || 30}-day projection
          </p>
        </div>

        <div className="forecast-header-right">
          <div className={`forecast-trend-badge ${tone.tone}`}>{tone.trend}</div>
        </div>
      </div>

      <div className="forecast-metrics-grid premium-forecast-metrics-grid">
        <div className="forecast-metric-card metric-animate">
          <span className="forecast-metric-label">Last Close</span>
          <strong>{formatCurrency(meta?.last_close, meta?.currency)}</strong>
        </div>

        <div className="forecast-metric-card metric-animate">
          <span className="forecast-metric-label">Forecast Close</span>
          <strong>{formatCurrency(meta?.forecast_close, meta?.currency)}</strong>
        </div>

        <div className={`forecast-metric-card ${tone.tone} metric-animate`}>
          <span className="forecast-metric-label">Expected Change</span>
          <strong>
            {tone.changePercent != null
              ? `${tone.changePercent > 0 ? "+" : ""}${tone.changePercent.toFixed(2)}%`
              : "N/A"}
          </strong>
        </div>

        <div className="forecast-metric-card metric-animate">
          <span className="forecast-metric-label">Model</span>
          <strong>{meta?.model || "N/A"}</strong>
        </div>
      </div>

      <div className="forecast-chart-wrapper upgraded premium-forecast-chart-wrapper ultra-chart-wrapper">
        <ResponsiveContainer width="100%" height={410}>
          <LineChart data={chartData} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="forecastAreaFade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.22} />
                <stop offset="70%" stopColor="#60a5fa" stopOpacity={0.08} />
                <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.01} />
              </linearGradient>

              <filter id="forecastLineGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <CartesianGrid
              strokeDasharray="3 7"
              stroke="rgba(148,163,184,0.10)"
              vertical={false}
            />

            <XAxis
              dataKey="date"
              tickFormatter={formatChartDate}
              stroke="#64748b"
              tickLine={false}
              axisLine={false}
              minTickGap={36}
              tickMargin={12}
            />

            <YAxis
              stroke="#64748b"
              tickFormatter={(value) => formatCompactNumber(value)}
              domain={["auto", "auto"]}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              width={86}
            />

            <Tooltip
              content={<ForecastTooltip />}
              cursor={{ stroke: "rgba(148,163,184,0.24)", strokeDasharray: "4 6" }}
            />

            {forecastStart && (
              <ReferenceLine
                x={forecastStart}
                stroke="#93c5fd"
                strokeDasharray="4 6"
                label={{
                  value: "Projection",
                  position: "top",
                  fill: "#93c5fd",
                  fontSize: 12,
                }}
              />
            )}

            <Area
              type="monotone"
              dataKey="forecast"
              stroke="none"
              fill="url(#forecastAreaFade)"
              isAnimationActive
              animationDuration={900}
            />

            <Line
              type="monotone"
              dataKey="historical"
              stroke="#94a3b8"
              strokeWidth={2.6}
              dot={false}
              connectNulls={false}
              activeDot={{ r: 4 }}
              isAnimationActive
              animationDuration={850}
              animationEasing="ease-out"
            />

            <Line
              type="monotone"
              dataKey="forecast"
              stroke="#60a5fa"
              strokeWidth={2.8}
              strokeDasharray="3 7"
              dot={{
                r: 2.8,
                stroke: "#93c5fd",
                strokeWidth: 1.5,
                fill: "#dbeafe",
              }}
              connectNulls={false}
              activeDot={{
                r: 6,
                stroke: "#60a5fa",
                strokeWidth: 2,
                fill: "#0b1220",
              }}
              filter="url(#forecastLineGlow)"
              isAnimationActive
              animationDuration={1050}
              animationEasing="ease-out"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className={`forecast-insight-panel upgraded ${tone.tone}`}>
        <div className="forecast-insight-top">
          <span className="forecast-insight-badge">FirePulse Forecast Insight</span>
          <span className={`forecast-confidence ${tone.tone}`}>
            Moderate Confidence
          </span>
        </div>

        <p className="forecast-insight-text">{tone.insight}</p>

        <div className="forecast-insight-meta">
          <span>
            Projection Horizon: <strong>{meta?.horizon_days || 30} days</strong>
          </span>
          <span>
            Signal: <strong>{tone.trend}</strong>
          </span>
        </div>
      </div>
    </section>
  );
}

export default ForecastChart;