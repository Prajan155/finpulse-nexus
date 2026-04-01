import {
  formatLargeNumber,
  formatPercent,
  formatPrice,
} from "../../utils/formatters";
import AppButton from "../common/AppButton";

function getTrendClass(change) {
  const value = Number(change);
  if (!Number.isFinite(value)) return "neutral";
  if (value > 0) return "positive";
  if (value < 0) return "negative";
  return "neutral";
}

function toValidNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function formatSafeNumber(value, digits = 2) {
  const num = toValidNumber(value);
  if (num === null) return "—";
  return num.toFixed(digits);
}

function formatSafePercent(value, digits = 2) {
  const num = toValidNumber(value);
  if (num === null) return "—";
  return `${num.toFixed(digits)}%`;
}

function formatSafeLargeNumber(value) {
  const num = toValidNumber(value);
  if (num === null) return "—";
  return formatLargeNumber(num);
}

function CompareSummaryCards({
  companies = [],
  metricWinners = {},
  rankedSymbols = [],
  onAddToWatchlist,
}) {
  if (!companies.length) return null;

  return (
    <div className="compare-summary-grid premium-compare-summary-grid ultra-compare-summary-grid-v2">
      {companies.map((company) => {
        const symbol =
          company?.symbol ??
          company?.ticker ??
          company?.stock_symbol ??
          "—";

        const companyName =
          company?.company_name ??
          company?.companyName ??
          company?.name ??
          symbol;

        const sector =
          company?.sector ??
          company?.industry ??
          "Sector unavailable";

        const currentPrice =
          company?.current_price ??
          company?.currentPrice ??
          null;

        const change =
          company?.change ??
          company?.price_change ??
          null;

        const changePercent =
          company?.change_percent ??
          company?.changePercent ??
          company?.price_change_percent ??
          null;

        const pe =
          company?.pe_ratio ??
          company?.pe ??
          company?.trailingPE ??
          company?.trailing_pe ??
          null;

        const roe =
          company?.roe ??
          company?.returnOnEquity ??
          company?.return_on_equity ??
          null;

        const marketCap =
          company?.market_cap ??
          company?.marketCap ??
          company?.marketcap ??
          null;

        const recommendationLabel =
          company?.recommendation?.label ??
          company?.recommendation_label ??
          company?.recommendation ??
          "N/A";

        const recommendationScore =
          company?.recommendation?.score ??
          company?.recommendation_score ??
          company?.score ??
          null;

        const trendClass = getTrendClass(change);
        const rank = rankedSymbols.indexOf(symbol);
        const isTop = rank === 0;
        const isSecond = rank === 1;
        const isValueLeader = metricWinners?.pe_ratio === symbol;
        const isProfitLeader = metricWinners?.roe === symbol;
        const isRecommendationLeader = metricWinners?.recommendation === symbol;

        return (
          <section
            key={symbol}
            className={[
              "section-card",
              "compare-summary-card",
              "premium-compare-card",
              "ultra-compare-summary-card",
              isTop ? "top-card winner-card" : "",
              isSecond ? "runner-card" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {isTop && <div className="top-badge">👑 Winner</div>}
            {!isTop && isSecond && <div className="top-badge alt">⚡ Runner-up</div>}

            <div className="compare-card-head">
              <div>
                <div className="compare-card-symbol-row">
                  <h3 className="compare-card-symbol">{symbol}</h3>
                  {isRecommendationLeader && (
                    <span className="compare-mini-pill">Top Pick</span>
                  )}
                </div>

                <p className="compare-card-company">{companyName}</p>
                <p className="compare-card-sector">{sector}</p>
              </div>

              <div className={`compare-card-trend ${trendClass}`} />
            </div>

            <div className="compare-card-price-block compare-card-price-block-v2">
              <div className="compare-price-main">
                <span className="compare-price-label">Current Price</span>
                <div className="compare-card-price">{formatPrice(currentPrice)}</div>
              </div>

              <div className={`compare-card-change-wrap ${trendClass}`}>
                <span className="compare-change-label">Net Change</span>
                <div className={`compare-card-change ${trendClass}`}>
                  <span>Change: {formatPrice(change)}</span>
                  <span>•</span>
                  <span>Change Percent:{formatPercent(changePercent)}</span>
                </div>
              </div>
            </div>

            <div className="compare-card-metrics">
              <div
                className={`compare-metric-chip ${
                  isValueLeader ? "highlight" : ""
                }`}
              >
                <span>P/E Ratio</span>
                <strong>{formatSafeNumber(pe)}</strong>
              </div>

              <div
                className={`compare-metric-chip ${
                  isProfitLeader ? "highlight" : ""
                }`}
              >
                <span>ROE</span>
                <strong>{formatSafePercent(roe)}</strong>
              </div>

              <div className="compare-metric-chip">
                <span>Market Cap</span>
                <strong>{formatSafeLargeNumber(marketCap)}</strong>
              </div>

              <div className="compare-metric-chip">
                <span>Recommendation</span>
                <strong>{recommendationLabel}</strong>
              </div>
            </div>

            <div className="compare-card-footer">
              <div className="compare-score-chip">
                Score:{" "}
                {toValidNumber(recommendationScore) !== null
                  ? Number(recommendationScore).toFixed(1)
                  : "N/A"}
              </div>

              <AppButton
                variant="secondary"
                onClick={() => onAddToWatchlist?.(symbol)}
              >
                + Watchlist
              </AppButton>
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default CompareSummaryCards;