import { memo } from "react";
import useStockQuote from "../../hooks/useStockQuote";
import useRecommendation from "../../hooks/useRecommendation";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import { formatPrice } from "../../utils/formatters";

function getChangeClass(change) {
  if (change === null || change === undefined) return "neutral";
  if (change > 0) return "positive";
  if (change < 0) return "negative";
  return "neutral";
}

function getRecommendationClass(label) {
  if (!label) return "badge-neutral";

  const value = String(label).toUpperCase();

  if (value.includes("STRONG BUY")) return "badge-strong-buy";
  if (value.includes("BUY")) return "badge-buy";
  if (value.includes("HOLD")) return "badge-hold";
  if (value.includes("SELL")) return "badge-sell";
  return "badge-neutral";
}

function formatSignedNumber(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "N/A";
  }
  if (Math.abs(value) < 0.000001) return "0.00";
  return `${value > 0 ? "+" : "-"}${Math.abs(value).toFixed(2)}`;
}

function formatSignedPercent(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "N/A";
  }
  if (Math.abs(value) < 0.000001) return "0.00%";
  return `${value > 0 ? "+" : "-"}${Math.abs(value).toFixed(2)}%`;
}

function formatLastUpdated(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function StockHeaderStrip({ selectedSymbol }) {
  const {
    quote: quoteData,
    loading: quoteLoading,
    error: quoteError,
    lastUpdated,
  } = useStockQuote(selectedSymbol);

  const {
    data: recommendationData,
    loading: recommendationLoading,
    error: recommendationError,
  } = useRecommendation(selectedSymbol);

  const companyName =
    quoteData?.name ||
    quoteData?.company_name ||
    quoteData?.longName ||
    quoteData?.shortName ||
    "Selected Stock";

  const price = quoteData?.price ?? null;
  const change = quoteData?.change ?? null;
  const changePercent = quoteData?.changePercent ?? null;

  const recommendationLabel =
    recommendationData?.label ||
    recommendationData?.recommendation ||
    "N/A";

  const recommendationScore = recommendationData?.score ?? "N/A";
  const changeClass = getChangeClass(change);

  return (
    <section
      className={`stock-overview-ribbon premium-stock-overview-ribbon ultra-stock-header ${changeClass}`}
    >
      {(quoteLoading || recommendationLoading) && (
        <LoadingSpinner text="Loading stock overview..." />
      )}

      {(quoteError || recommendationError) && (
        <ErrorMessage message={quoteError || recommendationError} />
      )}

      {!quoteLoading && !quoteError && quoteData && (
        <>
          <div className="ultra-stock-header-top">
            <div className="ultra-stock-header-copy">
              <span className="stock-ribbon-kicker">Tracked Instrument</span>
              <h2 className="stock-ribbon-name">{companyName}</h2>
              <div className="stock-ribbon-symbol">{selectedSymbol}</div>
            </div>

            <div className="stock-ribbon-meta ultra-stock-header-meta">
              <div className="stock-chip">Equity</div>
              <div className="stock-chip">
                {quoteData?.exchange || quoteData?.market || "NSE"}
              </div>
              <div className={`stock-chip ${changeClass}`}>
                {changeClass === "positive"
                  ? "Positive momentum"
                  : changeClass === "negative"
                  ? "Negative momentum"
                  : "Neutral setup"}
              </div>
              <div className="stock-chip stock-chip-updated">
                Updated: {formatLastUpdated(lastUpdated)}
              </div>
            </div>
          </div>

          <div className="stock-ribbon-metrics premium-stock-ribbon-metrics ultra-stock-header-grid">
            <div className="stock-metric-card premium-stock-metric-card emphasis">
              <span className="stock-metric-label">Live Price</span>
              <span className="stock-metric-value">
                {Number.isFinite(price) ? formatPrice(price) : "N/A"}
              </span>
            </div>

            <div
              className={`stock-metric-card premium-stock-metric-card ${changeClass}`}
            >
              <span className="stock-metric-label">Net Change</span>
              <span className="stock-metric-value">
                {Number.isFinite(change) ? formatSignedNumber(change) : "N/A"}
              </span>
            </div>

            <div
              className={`stock-metric-card premium-stock-metric-card ${changeClass}`}
            >
              <span className="stock-metric-label">Change %</span>
              <span className="stock-metric-value">
                {Number.isFinite(changePercent) ? formatSignedPercent(changePercent) : "N/A"}
              </span>
            </div>

            <div className="stock-metric-card premium-stock-metric-card">
              <span className="stock-metric-label">Recommendation</span>
              <span
                className={`stock-reco-badge ${getRecommendationClass(
                  recommendationLabel
                )}`}
              >
                {recommendationLabel}
              </span>
            </div>

            <div className="stock-metric-card premium-stock-metric-card">
              <span className="stock-metric-label">FirePulse Score</span>
              <span className="stock-metric-value">{recommendationScore}</span>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default memo(StockHeaderStrip);