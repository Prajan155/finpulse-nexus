import { useMemo, useEffect, useState } from "react";
import { memo } from "react";
import useCorrelation from "../../hooks/useCorrelation";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";

function formatCorrelation(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "N/A";
  return num.toFixed(2);
}

function getCorrelationColor(value) {
  const num = Number(value);

  if (Number.isNaN(num)) {
    return {
      r: 100,
      g: 116,
      b: 139,
      color: "rgba(148,163,184,0.18)",
      glow: "none",
    };
  }

  const v = Math.max(0, Math.min(1, Math.abs(num)));
  const base = num >= 0 ? 1 : -1;

  const r = base > 0 ? Math.round(80 + 120 * (1 - v)) : 200;
  const g =
    base > 0
      ? Math.round(120 + 100 * v)
      : Math.round(80 + 50 * (1 - v));
  const b = Math.round(80 + 40 * (1 - v));

  return {
    r,
    g,
    b,
    color: `rgba(${r}, ${g}, ${b}, 0.35)`,
    glow: `0 0 14px rgba(${r}, ${g}, ${b}, 0.25)`,
  };
}

function getContrastTextColor(r, g, b) {
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance > 150 ? "#0f172a" : "#f8fafc";
}

function clusterCorrelation(symbols, matrix) {
  if (!matrix.length) return { symbols, matrix };

  const scores = symbols.map((_, i) => {
    const avg =
      matrix[i].reduce((sum, val) => sum + (Number(val) || 0), 0) /
      matrix[i].length;

    return { index: i, score: avg };
  });

  scores.sort((a, b) => b.score - a.score);

  const sortedSymbols = scores.map((s) => symbols[s.index]);
  const sortedMatrix = scores.map((row) =>
    scores.map((col) => matrix[row.index][col.index])
  );

  return { symbols: sortedSymbols, matrix: sortedMatrix };
}

function getHeatmapSummary(matrix) {
  if (!Array.isArray(matrix) || matrix.length < 2) {
    return {
      average: null,
      strongest: null,
      weakest: null,
      insight: "Not enough symbols to assess diversification.",
      tone: "neutral",
    };
  }

  const pairs = [];

  for (let i = 0; i < matrix.length; i += 1) {
    for (let j = i + 1; j < matrix.length; j += 1) {
      const value = Number(matrix[i][j]);
      if (!Number.isNaN(value)) {
        pairs.push({ row: i, col: j, value });
      }
    }
  }

  if (!pairs.length) {
    return {
      average: null,
      strongest: null,
      weakest: null,
      insight:
        "Correlation data is available but insufficient for pairwise analysis.",
      tone: "neutral",
    };
  }

  const average =
    pairs.reduce((sum, pair) => sum + pair.value, 0) / pairs.length;

  const strongest = [...pairs].sort((a, b) => b.value - a.value)[0];
  const weakest = [...pairs].sort((a, b) => a.value - b.value)[0];

  let insight = "";
  let tone = "neutral";

  if (average >= 0.75) {
    insight =
      "Most selected stocks move closely together, so diversification benefit is limited.";
    tone = "negative";
  } else if (average >= 0.45) {
    insight =
      "The basket shows moderate co-movement. Diversification exists, but overlap is still meaningful.";
    tone = "neutral";
  } else {
    insight =
      "The selected stocks show relatively low co-movement, which supports stronger diversification.";
    tone = "positive";
  }

  return { average, strongest, weakest, insight, tone };
}

function CorrelationHeatmap({ selectedSymbol }) {
  const [range, setRange] = useState("6mo");
  const [hoveredCell, setHoveredCell] = useState(null);
  const [activeAxis, setActiveAxis] = useState(null);
  const [tickerInput, setTickerInput] = useState("");
  const [tickerError, setTickerError] = useState("");

  const [tickers, setTickers] = useState(() => {
    const defaults = ["RELIANCE.NS", "TCS.NS", "INFY.NS", "HDFCBANK.NS"];

    if (selectedSymbol && !defaults.includes(selectedSymbol)) {
      return [selectedSymbol, ...defaults.slice(0, 3)];
    }

    return defaults;
  });

  useEffect(() => {
    if (!selectedSymbol) return;

    setTickers((prev) => {
      if (prev.includes(selectedSymbol)) return prev;
      return [selectedSymbol, ...prev.slice(0, 3)];
    });
  }, [selectedSymbol]);

  function handleAddTicker() {
    const cleaned = tickerInput.trim().toUpperCase();

    if (!cleaned) {
      setTickerError("Please enter a ticker.");
      return;
    }

    if (!cleaned.includes(".")) {
      setTickerError("Use full ticker format like RELIANCE.NS.");
      return;
    }

    if (tickers.includes(cleaned)) {
      setTickerError("Ticker already added.");
      setTickerInput("");
      return;
    }

    if (tickers.length >= 6) {
      setTickerError("You can compare up to 6 tickers.");
      return;
    }

    setTickers((prev) => [...prev, cleaned]);
    setTickerInput("");
    setTickerError("");
  }

  function handleRemoveTicker(tickerToRemove) {
    setTickers((prev) => {
      if (prev.length <= 2) {
        setTickerError("At least 2 tickers are required.");
        return prev;
      }

      setTickerError("");
      return prev.filter((ticker) => ticker !== tickerToRemove);
    });
  }

  const { data, loading, error } = useCorrelation(tickers, range);

  const rawSymbols = data?.symbols || tickers;
  const rawMatrix = data?.matrix || [];

  const { symbols, matrix } = useMemo(() => {
    return clusterCorrelation(rawSymbols, rawMatrix);
  }, [rawSymbols, rawMatrix]);

  const summary = useMemo(() => {
    const base = getHeatmapSummary(matrix);

    if (!base.strongest || !base.weakest) return base;

    return {
      ...base,
      strongestLabel: `${symbols[base.strongest.row]} × ${symbols[base.strongest.col]}`,
      weakestLabel: `${symbols[base.weakest.row]} × ${symbols[base.weakest.col]}`,
    };
  }, [matrix, symbols]);

  return (
    <section className="section-card correlation-card upgraded premium-correlation-card">
      <div className="chart-card-header enhanced premium-chart-card-header">
        <div>
          <span className="section-kicker">Diversification Matrix</span>
          <h2>Correlation Heatmap</h2>
          <p className="chart-subtitle">
            Diversification view across selected stocks
          </p>
        </div>

        <div className="chart-range-switcher premium-range-switcher">
          {["1mo", "3mo", "6mo", "1y", "2y", "5y"].map((item) => (
            <button
              key={item}
              type="button"
              className={`range-btn ${range === item ? "active" : ""}`}
              onClick={() => setRange(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {!loading && !error && matrix.length > 0 && (
        <div className="correlation-summary-strip premium-correlation-summary-strip">
          <div className="correlation-summary-card">
            <span>Average Correlation</span>
            <strong>
              {summary.average != null ? formatCorrelation(summary.average) : "N/A"}
            </strong>
          </div>

          <div className="correlation-summary-card wide">
            <span>Strongest Pair</span>
            <strong>
              {summary.strongestLabel || "N/A"}
              {summary.strongest
                ? ` · ${formatCorrelation(summary.strongest.value)}`
                : ""}
            </strong>
          </div>

          <div className="correlation-summary-card wide">
            <span>Weakest Pair</span>
            <strong>
              {summary.weakestLabel || "N/A"}
              {summary.weakest
                ? ` · ${formatCorrelation(summary.weakest.value)}`
                : ""}
            </strong>
          </div>
        </div>
      )}

      <div className="correlation-controls upgraded premium-correlation-controls">
        <div className="correlation-input-wrap">
          <input
            type="text"
            value={tickerInput}
            onChange={(e) => {
              setTickerInput(e.target.value);
              if (tickerError) setTickerError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddTicker();
            }}
            placeholder="Enter ticker (e.g. RELIANCE.NS)"
            className="correlation-input"
          />
          {tickerError && (
            <div className="correlation-inline-error">{tickerError}</div>
          )}
        </div>

        <button
          type="button"
          className="range-btn add-ticker-btn"
          onClick={handleAddTicker}
        >
          Add
        </button>
      </div>

      <div className="correlation-ticker-row">
        {tickers.map((ticker) => (
          <span key={ticker} className="correlation-chip upgraded">
            {ticker}
            <button
              type="button"
              className="correlation-chip-remove"
              onClick={() => handleRemoveTicker(ticker)}
            >
              ×
            </button>
          </span>
        ))}
      </div>

      {loading && <LoadingSpinner text="Loading correlation heatmap..." />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && matrix.length > 0 && (
        <>
          <div className="heatmap-wrapper upgraded premium-heatmap-wrapper">
            <div
              className="heatmap-grid"
              style={{ gridTemplateColumns: `180px repeat(${symbols.length}, 1fr)` }}
            >
              <div className="heatmap-corner"></div>

              {symbols.map((symbol, colIndex) => (
                <div
                  key={`col-${symbol}`}
                  className={`heatmap-header upgraded ${
                    activeAxis?.col === colIndex ? "axis-header-active" : ""
                  }`}
                >
                  {symbol}
                </div>
              ))}

              {symbols.map((rowSymbol, rowIndex) => (
                <div
                  className="heatmap-row"
                  key={`row-${rowSymbol}`}
                  style={{ display: "contents" }}
                >
                  <div
                    className={`heatmap-header heatmap-row-label upgraded ${
                      activeAxis?.row === rowIndex ? "axis-header-active" : ""
                    }`}
                  >
                    {rowSymbol}
                  </div>

                  {symbols.map((colSymbol, colIndex) => {
                    const value = matrix?.[rowIndex]?.[colIndex];
                    const { r, g, b, color, glow } = getCorrelationColor(value);
                    const textColor = getContrastTextColor(r, g, b);
                    const isDiagonal = rowIndex === colIndex;
                    const isHovered = hoveredCell === `${rowSymbol}-${colSymbol}`;
                    const isAxisActive =
                      activeAxis &&
                      (activeAxis.row === rowIndex || activeAxis.col === colIndex);
                    const pairLabel = `${rowSymbol} × ${colSymbol}`;

                    return (
                      <div
                        key={`${rowSymbol}-${colSymbol}`}
                        className={`heatmap-cell upgraded ${
                          isDiagonal ? "diagonal" : ""
                        } ${isAxisActive ? "axis-active" : ""}`}
                        title={`${rowSymbol} vs ${colSymbol} correlation: ${formatCorrelation(
                          value
                        )}`}
                        onMouseEnter={() => {
                          setHoveredCell(`${rowSymbol}-${colSymbol}`);
                          setActiveAxis({ row: rowIndex, col: colIndex });
                        }}
                        onMouseLeave={() => {
                          setHoveredCell(null);
                          setActiveAxis(null);
                        }}
                        style={{
                          backgroundColor: isDiagonal
                            ? "rgba(148,163,184,0.12)"
                            : color,
                          color: isDiagonal ? "#64748b" : textColor,
                          fontWeight: 700,
                          border: isDiagonal
                            ? "1px solid rgba(148,163,184,0.18)"
                            : isHovered
                            ? "1px solid rgba(255,255,255,0.16)"
                            : "1px solid rgba(255,255,255,0.04)",
                          transform:
                            !isDiagonal && isHovered
                              ? "translateY(-2px) scale(1.03)"
                              : isAxisActive && !isDiagonal
                              ? "scale(1.01)"
                              : "scale(1)",
                          boxShadow: !isDiagonal && isHovered ? glow : "none",
                          cursor: "pointer",
                          opacity:
                            activeAxis && !isAxisActive && !isDiagonal ? 0.42 : 1,
                        }}
                      >
                        <div className="heatmap-cell-inner">
                          <span className="heatmap-cell-value">
                            {formatCorrelation(value)}
                          </span>

                          {!isDiagonal && isHovered && (
                            <div className="heatmap-hover-popover">
                              <span className="heatmap-hover-pair">{pairLabel}</span>
                              <strong>{formatCorrelation(value)}</strong>
                              <span className="heatmap-hover-note">
                                {Number(value) >= 0.75
                                  ? "High co-movement"
                                  : Number(value) >= 0.45
                                  ? "Moderate overlap"
                                  : "Lower overlap"}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className={`correlation-insight-panel ${summary.tone}`}>
            <div className="correlation-insight-top">
              <span className="correlation-insight-badge">
                FirePulse Diversification Insight
              </span>
              <span className={`correlation-signal ${summary.tone}`}>
                {summary.tone === "positive"
                  ? "Good diversification"
                  : summary.tone === "negative"
                  ? "High overlap"
                  : "Moderate overlap"}
              </span>
            </div>

            <p className="correlation-insight-text">{summary.insight}</p>

            <div className="heatmap-legend upgraded">
              <span className="heatmap-legend-label">Low correlation</span>
              <div className="heatmap-legend-bar"></div>
              <span className="heatmap-legend-label">High correlation</span>
            </div>
          </div>
        </>
      )}

      {!loading && !error && matrix.length === 0 && (
        <p>No correlation data available.</p>
      )}
    </section>
  );
}


export default memo(CorrelationHeatmap);
