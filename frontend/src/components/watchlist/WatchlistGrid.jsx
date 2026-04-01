// WatchlistGrid.jsx
import {
  ArrowUpRight,
  Flame,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  Radar,
} from "lucide-react";
import WatchlistCard from "./WatchlistCard";

function normalizeNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function getRecommendationWeight(item) {
  const label = (
    item?.recommendation ||
    item?.label ||
    item?.rating ||
    ""
  ).toString().toUpperCase();

  if (label.includes("STRONG BUY")) return 10;
  if (label.includes("BUY")) return 8;
  if (label.includes("HOLD")) return 5;
  if (label.includes("SELL")) return 2;
  return 0;
}

function getOpportunityScore(item) {
  const aiScore = normalizeNumber(
    item?.fitScore ??
      item?.score ??
      item?.aiScore ??
      item?.composite_score ??
      item?.rating_score
  );
  const changePercent = normalizeNumber(item?.changePercent);
  const recommendationWeight = getRecommendationWeight(item);

  let portfolioBonus = 0;
  if (item?.portfolioTag === "diversifier") portfolioBonus = 2;
  if (item?.portfolioTag === "overlap") portfolioBonus = -1.5;
  if (item?.portfolioTag === "risk_add") portfolioBonus = -2;
  if (item?.lowCorrelationCandidate) portfolioBonus += 1;
  if (item?.highCorrelation) portfolioBonus -= 1;

  return (
    (aiScore ?? 0) * 1.2 +
    recommendationWeight +
    (changePercent && changePercent > 0 ? changePercent : 0) +
    portfolioBonus
  );
}

function getTopOpportunity(items) {
  if (!Array.isArray(items) || items.length === 0) return null;

  return [...items]
    .sort((a, b) => getOpportunityScore(b) - getOpportunityScore(a))
    .find((item) => item?.symbol);
}

function getMovers(items) {
  if (!Array.isArray(items) || items.length === 0) return [];

  return [...items]
    .filter((item) => normalizeNumber(item?.changePercent) !== null)
    .sort(
      (a, b) =>
        Math.abs(normalizeNumber(b?.changePercent)) -
        Math.abs(normalizeNumber(a?.changePercent))
    )
    .slice(0, 5);
}

function formatSignedPercent(value) {
  const numeric = normalizeNumber(value);
  if (numeric === null) return "Tracking";
  const prefix = numeric > 0 ? "+" : "";
  return `${prefix}${numeric.toFixed(2)}%`;
}

function getMoverClass(value) {
  const numeric = normalizeNumber(value);
  if (numeric === null) return "neutral";
  if (numeric > 0) return "positive";
  if (numeric < 0) return "negative";
  return "neutral";
}

function getPortfolioFitText(item) {
  if (!item) {
    return "FirePulse is scanning your watchlist for the strongest opportunity.";
  }

  if (item.highCorrelation) {
    return `${item.symbol} is strong, but correlation versus your current portfolio is high, so diversification benefit looks limited.`;
  }

  if (item.lowCorrelationCandidate) {
    return `${item.symbol} stands out as a lower-correlation watchlist idea and may improve portfolio balance.`;
  }

  if (item.portfolioTag === "diversifier") {
    return `${item.symbol} looks like the strongest portfolio-fit candidate and may improve diversification.`;
  }

  if (item.portfolioTag === "overlap") {
    return `${item.symbol} is strong, but it overlaps your current holdings and may deepen concentration.`;
  }

  if (item.portfolioTag === "risk_add") {
    return `${item.symbol} is on watch, but right now it may add risk without enough conviction.`;
  }

  return `${item.symbol} is currently FirePulse's best available watchlist opportunity.`;
}

function WatchlistGrid({
  items = [],
  intelligenceSummary,
  onRemove,
  setSelectedSymbol,
  setActivePage,
}) {
  const topOpportunity = getTopOpportunity(items);
  const movers = getMovers(items);

  const openSymbol = (symbol) => {
    if (!symbol) return;
    setSelectedSymbol?.(symbol);
    setActivePage?.("dashboard");
  };

  return (
    <div className="watchlist-layout" style={{ display: "grid", gap: 22 }}>
      <div
        className="watchlist-top-strip"
        style={{
          display: "grid",
          gridTemplateColumns: "1.25fr 0.95fr",
          gap: 18,
          alignItems: "stretch",
        }}
      >
        <article
          className="section-card watchlist-spotlight-card"
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 26,
            border: "1px solid rgba(96,165,250,0.14)",
            background:
              "linear-gradient(135deg, rgba(2,6,23,0.98), rgba(6,22,48,0.96) 55%, rgba(11,37,78,0.94))",
            boxShadow:
              "0 26px 70px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.04)",
            padding: 24,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              background:
                "radial-gradient(circle at 14% 18%, rgba(249,115,22,0.18), transparent 26%), radial-gradient(circle at 90% 12%, rgba(59,130,246,0.2), transparent 30%)",
            }}
          />

          <div style={{ position: "relative", zIndex: 1 }}>
            <div
              className="watchlist-spotlight-header"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 16,
                marginBottom: 20,
              }}
            >
              <div
                className="watchlist-spotlight-badge"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 14px",
                  borderRadius: 999,
                  background: "rgba(249,115,22,0.1)",
                  border: "1px solid rgba(249,115,22,0.18)",
                  color: "#fdba74",
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                }}
              >
                <Flame size={16} />
                <span>Top Opportunity</span>
              </div>

              {topOpportunity?.symbol && (
                <button
                  type="button"
                  className="watchlist-mini-open-btn"
                  onClick={() => openSymbol(topOpportunity.symbol)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    border: "1px solid rgba(96,165,250,0.18)",
                    background: "rgba(59,130,246,0.1)",
                    color: "#dbeafe",
                    padding: "10px 14px",
                    borderRadius: 999,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <span>Open</span>
                  <ArrowUpRight size={15} />
                </button>
              )}
            </div>

            <div
              className="watchlist-spotlight-body"
              style={{
                display: "grid",
                gridTemplateColumns: "1.1fr 0.9fr",
                gap: 20,
                alignItems: "stretch",
              }}
            >
              <div>
                <h3
                  className="watchlist-spotlight-symbol"
                  style={{
                    margin: 0,
                    color: "#f8fafc",
                    fontSize: 38,
                    fontWeight: 800,
                    letterSpacing: "-0.04em",
                  }}
                >
                  {topOpportunity?.symbol || "Scanning..."}
                </h3>

                <p
                  className="watchlist-urgency"
                  style={{
                    margin: "12px 0 0",
                    color: "#86efac",
                    fontWeight: 800,
                    fontSize: 16,
                  }}
                >
                  ⚡ High momentum + portfolio fit signal detected
                </p>

                <p
                  className="watchlist-spotlight-text"
                  style={{
                    margin: "14px 0 0",
                    color: "rgba(226,232,240,0.86)",
                    fontSize: 17,
                    lineHeight: 1.7,
                    maxWidth: 680,
                  }}
                >
                  {getPortfolioFitText(topOpportunity)}
                </p>
              </div>

              <div
                className="watchlist-spotlight-metrics"
                style={{
                  display: "grid",
                  gap: 12,
                }}
              >
                <div
                  className="watchlist-spotlight-metric"
                  style={{
                    padding: 16,
                    borderRadius: 18,
                    background: "rgba(15,23,42,0.48)",
                    border: "1px solid rgba(148,163,184,0.1)",
                  }}
                >
                  <span
                    className="watchlist-spotlight-label"
                    style={{
                      display: "block",
                      marginBottom: 8,
                      color: "#93c5fd",
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                    }}
                  >
                    Portfolio Fit
                  </span>
                  <strong style={{ color: "#f8fafc", fontSize: 28, fontWeight: 800 }}>
                    {normalizeNumber(topOpportunity?.fitScore)?.toFixed(1) || "—"}/10
                  </strong>
                </div>

                <div
                  className="watchlist-spotlight-metric"
                  style={{
                    padding: 16,
                    borderRadius: 18,
                    background: "rgba(15,23,42,0.48)",
                    border: "1px solid rgba(148,163,184,0.1)",
                  }}
                >
                  <span
                    className="watchlist-spotlight-label"
                    style={{
                      display: "block",
                      marginBottom: 8,
                      color: "#93c5fd",
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                    }}
                  >
                    Change
                  </span>
                  <strong
                    className={getMoverClass(topOpportunity?.changePercent)}
                    style={{
                      color:
                        getMoverClass(topOpportunity?.changePercent) === "positive"
                          ? "#86efac"
                          : getMoverClass(topOpportunity?.changePercent) === "negative"
                          ? "#fca5a5"
                          : "#f8fafc",
                      fontSize: 28,
                      fontWeight: 800,
                    }}
                  >
                    {formatSignedPercent(topOpportunity?.changePercent)}
                  </strong>
                </div>

                <div
                  className="watchlist-spotlight-metric"
                  style={{
                    padding: 16,
                    borderRadius: 18,
                    background: "rgba(15,23,42,0.48)",
                    border: "1px solid rgba(148,163,184,0.1)",
                  }}
                >
                  <span
                    className="watchlist-spotlight-label"
                    style={{
                      display: "block",
                      marginBottom: 8,
                      color: "#93c5fd",
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                    }}
                  >
                    Correlation
                  </span>
                  <strong style={{ color: "#f8fafc", fontSize: 28, fontWeight: 800 }}>
                    {normalizeNumber(topOpportunity?.highestCorrelation)?.toFixed(2) ||
                      "—"}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </article>

        <article
          className="section-card watchlist-movers-card"
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 26,
            border: "1px solid rgba(96,165,250,0.14)",
            background:
              "linear-gradient(135deg, rgba(2,6,23,0.98), rgba(6,22,48,0.96) 55%, rgba(11,37,78,0.94))",
            boxShadow:
              "0 26px 70px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.04)",
            padding: 24,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              background:
                "radial-gradient(circle at 90% 14%, rgba(59,130,246,0.18), transparent 26%)",
            }}
          />

          <div style={{ position: "relative", zIndex: 1 }}>
            <div
              className="watchlist-movers-header"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 16,
                marginBottom: 18,
              }}
            >
              <div>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 10,
                    padding: "8px 12px",
                    borderRadius: 999,
                    background: "rgba(59,130,246,0.1)",
                    border: "1px solid rgba(59,130,246,0.16)",
                    color: "#93c5fd",
                    fontSize: 12,
                    fontWeight: 800,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                  }}
                >
                  <Radar size={14} />
                  Live movers
                </div>

                <h3
                  style={{
                    margin: 0,
                    color: "#f8fafc",
                    fontSize: 30,
                    fontWeight: 800,
                    letterSpacing: "-0.03em",
                  }}
                >
                  Today Movers
                </h3>

                <p
                  style={{
                    margin: "10px 0 0",
                    color: "rgba(226,232,240,0.76)",
                    fontSize: 15,
                    lineHeight: 1.65,
                  }}
                >
                  Fastest watchlist moves worth checking now.
                </p>
              </div>

              {intelligenceSummary?.riskAdds > 0 && (
                <div
                  className="watchlist-movers-risk-chip"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "10px 14px",
                    borderRadius: 999,
                    background: "rgba(239,68,68,0.1)",
                    border: "1px solid rgba(239,68,68,0.16)",
                    color: "#fca5a5",
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  <ShieldAlert size={14} />
                  <span>{intelligenceSummary.riskAdds} risk adds</span>
                </div>
              )}
            </div>

            <div
              className="watchlist-movers-list"
              style={{
                display: "grid",
                gap: 10,
              }}
            >
              {movers.length > 0 ? (
                movers.map((item) => {
                  const changePercent = normalizeNumber(item?.changePercent);
                  const positive = changePercent !== null && changePercent >= 0;

                  return (
                    <button
                      type="button"
                      key={item.id || item.symbol}
                      className="watchlist-mover-pill"
                      onClick={() => openSymbol(item.symbol)}
                      style={{
                        width: "100%",
                        border: "1px solid rgba(148,163,184,0.1)",
                        background: "rgba(15,23,42,0.48)",
                        color: "#f8fafc",
                        padding: "16px 18px",
                        borderRadius: 18,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 14,
                        textAlign: "left",
                      }}
                    >
                      <span
                        className="watchlist-mover-pill-left"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          minWidth: 0,
                        }}
                      >
                        <span
                          className="watchlist-mover-icon"
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 12,
                            display: "grid",
                            placeItems: "center",
                            color: positive ? "#86efac" : "#fca5a5",
                            background: positive
                              ? "rgba(34,197,94,0.1)"
                              : "rgba(239,68,68,0.1)",
                            border: positive
                              ? "1px solid rgba(34,197,94,0.16)"
                              : "1px solid rgba(239,68,68,0.16)",
                            flexShrink: 0,
                          }}
                        >
                          {positive ? (
                            <TrendingUp size={16} />
                          ) : (
                            <TrendingDown size={16} />
                          )}
                        </span>

                        <span
                          className="watchlist-mover-copy"
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            minWidth: 0,
                          }}
                        >
                          <span
                            className="watchlist-mover-symbol"
                            style={{
                              fontSize: 16,
                              fontWeight: 800,
                              color: "#f8fafc",
                            }}
                          >
                            {item.symbol}
                          </span>
                          <span
                            className="watchlist-mover-tag"
                            style={{
                              marginTop: 4,
                              color: "rgba(203,213,225,0.72)",
                              fontSize: 13,
                              fontWeight: 600,
                            }}
                          >
                            {item.portfolioTag === "diversifier"
                              ? "Portfolio fit"
                              : item.portfolioTag === "overlap"
                              ? "Overlap"
                              : item.portfolioTag === "risk_add"
                              ? "Risk add"
                              : item.lowCorrelationCandidate
                              ? "Low corr"
                              : "On watch"}
                          </span>
                        </span>
                      </span>

                      <span
                        className={`watchlist-mover-change ${getMoverClass(
                          changePercent
                        )}`}
                        style={{
                          color:
                            getMoverClass(changePercent) === "positive"
                              ? "#86efac"
                              : getMoverClass(changePercent) === "negative"
                              ? "#fca5a5"
                              : "#f8fafc",
                          fontSize: 16,
                          fontWeight: 800,
                          flexShrink: 0,
                        }}
                      >
                        {formatSignedPercent(changePercent)}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div
                  className="watchlist-movers-empty"
                  style={{
                    padding: 18,
                    borderRadius: 18,
                    background: "rgba(15,23,42,0.48)",
                    border: "1px solid rgba(148,163,184,0.1)",
                    color: "#cbd5e1",
                    fontWeight: 600,
                  }}
                >
                  Add quote-enriched items to surface live movers here.
                </div>
              )}
            </div>
          </div>
        </article>
      </div>

      <section
        className="watchlist-grid premium-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
          gap: 18,
        }}
      >
        {items.map((item) => (
          <WatchlistCard
            key={item.id || item.symbol}
            item={item}
            onRemove={onRemove}
            setSelectedSymbol={setSelectedSymbol} 
            setActivePage={setActivePage}
          />
        ))}
      </section>
    </div>
  );
}

export default WatchlistGrid;