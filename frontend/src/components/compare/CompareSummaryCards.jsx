import {
  formatLargeNumber,
  formatPercent,
  formatPrice,
} from "../../utils/formatters";

function getTrendClass(change) {
  const value = Number(change);
  if (Number.isNaN(value)) return "neutral";
  if (value > 0) return "positive";
  if (value < 0) return "negative";
  return "neutral";
}

function WinnerPill({ show, text = "Top Pick" }) {
  if (!show) return null;
  return <span className="compare-winner-pill">{text}</span>;
}

function CompareSummaryCards({
  companies = [],
  metricWinners = {},
  onAddToWatchlist,
}) {
  return (
    <div className="compare-summary-grid premium-compare-summary-grid">
      {companies.map((company, index) => {
        const trendClass = getTrendClass(company.change);
        const isRecommendationWinner =
          metricWinners?.recommendation === company.symbol;
        const isProfitWinner = metricWinners?.profit_margin === company.symbol;
        const isValueWinner = metricWinners?.pe_ratio === company.symbol;

        return (
          <section
            key={company.symbol}
            className={`section-card compare-summary-card premium-compare-card compare-card-${
              index + 1
            }`}
          >
            <div className="compare-card-glow" />

            <div className="compare-summary-top">
              <div className="compare-header-block">
                <div className="compare-symbol-row">
                  <p className="compare-symbol">{company.symbol}</p>
                  <WinnerPill show={isRecommendationWinner} text="Best Overall" />
                </div>

                <h3 className="compare-company-name">{company.company_name}</h3>
                <p className="compare-sector">
                  {company.sector || "Sector unavailable"}
                </p>
              </div>

              <div className={`compare-trend-dot ${trendClass}`} />
            </div>

            <div className="compare-price-block compact-price-block">
              <div className="compare-current-price">
                {formatPrice(company.current_price)}
              </div>

              <div className={`compare-change premium-change ${trendClass}`}>
                <span>{formatPrice(company.change)}</span>
                <span className="compare-change-divider">•</span>
                <span>{formatPercent(company.change_percent)}</span>
              </div>
            </div>

            <div className="compare-mini-metrics-grid">
              <div className="metric-box">
                <span>Market Cap</span>
                <strong>{formatLargeNumber(company.market_cap)}</strong>
              </div>

              <div className={`metric-box ${isValueWinner ? "metric-highlight" : ""}`}>
                <span>P/E</span>
                <strong>{company.pe_ratio ?? "N/A"}</strong>
              </div>

              <div
                className={`metric-box ${isProfitWinner ? "metric-highlight" : ""}`}
              >
                <span>ROE</span>
                <strong>{company.roe != null ? `${company.roe}%` : "N/A"}</strong>
              </div>

              <div className="metric-box">
                <span>Rec.</span>
                <strong>{company.recommendation?.label || "N/A"}</strong>
              </div>
            </div>

            <div className="compare-card-footer compact-card-footer">
              <div className="compare-score-chip">
                Score:{" "}
                {company.recommendation?.score != null
                  ? Number(company.recommendation.score).toFixed(1)
                  : "N/A"}
              </div>

              {isProfitWinner ? (
                <div className="compare-footer-badge">Profitability Leader</div>
              ) : null}
              {isValueWinner ? (
                <div className="compare-footer-badge">Value Leader</div>
              ) : null}
            </div>

            <div className="compare-card-actions">
              <button
                type="button"
                className="compare-add-btn"
                onClick={() => onAddToWatchlist?.(company.symbol)}
              >
                + Watchlist
              </button>
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default CompareSummaryCards;