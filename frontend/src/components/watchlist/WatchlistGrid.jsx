import {
  ArrowUpRight,
  Flame,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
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
    <div className="watchlist-layout">
      <div className="watchlist-top-strip">
        <article className="section-card watchlist-spotlight-card">
          <div className="watchlist-spotlight-header">
            <div className="watchlist-spotlight-badge">
              <Flame size={16} />
              <span>Top Opportunity</span>
            </div>

            {topOpportunity?.symbol && (
              <button
                type="button"
                className="watchlist-mini-open-btn"
                onClick={() => openSymbol(topOpportunity.symbol)}
              >
                <span>Open</span>
                <ArrowUpRight size={15} />
              </button>
            )}
          </div>

          <div className="watchlist-spotlight-body">
            <div>
              <h3 className="watchlist-spotlight-symbol">
                {topOpportunity?.symbol || "Scanning..."}
              </h3>

              <p className="watchlist-urgency">
                ⚡ High momentum + portfolio fit signal detected
              </p>

              <p className="watchlist-spotlight-text">
                {getPortfolioFitText(topOpportunity)}
              </p>
            </div>

            <div className="watchlist-spotlight-metrics">
              <div className="watchlist-spotlight-metric">
                <span className="watchlist-spotlight-label">Portfolio Fit</span>
                <strong>
                  {normalizeNumber(topOpportunity?.fitScore)?.toFixed(1) || "—"}/10
                </strong>
              </div>

              <div className="watchlist-spotlight-metric">
                <span className="watchlist-spotlight-label">Change</span>
                <strong className={getMoverClass(topOpportunity?.changePercent)}>
                  {formatSignedPercent(topOpportunity?.changePercent)}
                </strong>
              </div>

              <div className="watchlist-spotlight-metric">
                <span className="watchlist-spotlight-label">Correlation</span>
                <strong>
                  {normalizeNumber(topOpportunity?.highestCorrelation)?.toFixed(2) ||
                    "—"}
                </strong>
              </div>
            </div>
          </div>
        </article>

        <article className="section-card watchlist-movers-card">
          <div className="watchlist-movers-header">
            <div>
              <h3>Today Movers</h3>
              <p>Fastest watchlist moves worth checking now.</p>
            </div>

            {intelligenceSummary?.riskAdds > 0 && (
              <div className="watchlist-movers-risk-chip">
                <ShieldAlert size={14} />
                <span>{intelligenceSummary.riskAdds} risk adds</span>
              </div>
            )}
          </div>

          <div className="watchlist-movers-list">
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
                  >
                    <span className="watchlist-mover-pill-left">
                      <span className="watchlist-mover-icon">
                        {positive ? (
                          <TrendingUp size={14} />
                        ) : (
                          <TrendingDown size={14} />
                        )}
                      </span>

                      <span className="watchlist-mover-copy">
                        <span className="watchlist-mover-symbol">
                          {item.symbol}
                        </span>
                        <span className="watchlist-mover-tag">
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
                    >
                      {formatSignedPercent(changePercent)}
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="watchlist-movers-empty">
                Add quote-enriched items to surface live movers here.
              </div>
            )}
          </div>
        </article>
      </div>

      <section className="watchlist-grid premium-grid">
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