import useStockQuote from "../../hooks/useStockQuote";
import useRecommendation from "../../hooks/useRecommendation";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import { formatPrice, formatPercent } from "../../utils/formatters";

function getChangeClass(change) {
  const numericChange = Number(change);
  if (Number.isNaN(numericChange)) return "neutral";
  if (numericChange > 0) return "positive";
  if (numericChange < 0) return "negative";
  return "neutral";
}

function getRecommendationClass(label) {
  if (!label) return "badge-neutral";

  const value = label.toUpperCase();

  if (value.includes("STRONG BUY")) return "badge-strong-buy";
  if (value.includes("BUY")) return "badge-buy";
  if (value.includes("HOLD")) return "badge-hold";
  if (value.includes("SELL")) return "badge-sell";
  return "badge-neutral";
}

function StockHeaderStrip({ selectedSymbol }) {
  const { data: quoteData, loading: quoteLoading, error: quoteError } =
    useStockQuote(selectedSymbol);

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

  const price =
    quoteData?.price ??
    quoteData?.current_price ??
    quoteData?.regularMarketPrice ??
    "N/A";

  const change =
    quoteData?.change ??
    quoteData?.price_change ??
    quoteData?.regularMarketChange ??
    "N/A";

  const changePercent =
    quoteData?.changePercent ??
    quoteData?.percent_change ??
    quoteData?.regularMarketChangePercent ??
    "N/A";

  const recommendationLabel =
    recommendationData?.label ||
    recommendationData?.recommendation ||
    "N/A";

  const recommendationScore = recommendationData?.score ?? "N/A";

  const changeClass = getChangeClass(change);

  return (
    <section className={`stock-overview-ribbon premium-stock-overview-ribbon ${changeClass}`}>
      {(quoteLoading || recommendationLoading) && (
        <LoadingSpinner text="Loading stock overview..." />
      )}

      {(quoteError || recommendationError) && (
        <ErrorMessage message={quoteError || recommendationError} />
      )}

      {!quoteLoading && !quoteError && (
        <>
          <div className="stock-ribbon-company premium-stock-ribbon-company">
            <div className="stock-ribbon-copy">
              <span className="stock-ribbon-kicker">Tracked Instrument</span>
              <div className="stock-ribbon-name">{companyName}</div>
              <div className="stock-ribbon-symbol">{selectedSymbol}</div>
            </div>

            <div className="stock-ribbon-meta">
              <div className="stock-chip">Equity</div>
              <div className="stock-chip">NSE</div>
              <div className={`stock-chip ${changeClass}`}>
                {changeClass === "positive"
                  ? "Positive momentum"
                  : changeClass === "negative"
                  ? "Negative momentum"
                  : "Neutral"}
              </div>
            </div>
          </div>

          <div className="stock-ribbon-metrics premium-stock-ribbon-metrics">
            <div className="stock-metric-card premium-stock-metric-card emphasis">
              <span className="stock-metric-label">Price</span>
              <span className="stock-metric-value">{formatPrice(price)}</span>
            </div>

            <div className={`stock-metric-card premium-stock-metric-card ${changeClass}`}>
              <span className="stock-metric-label">Change</span>
              <span className="stock-metric-value">{formatPrice(change)}</span>
            </div>

            <div className={`stock-metric-card premium-stock-metric-card ${changeClass}`}>
              <span className="stock-metric-label">Change %</span>
              <span className="stock-metric-value">{formatPercent(changePercent)}</span>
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
              <span className="stock-metric-label">AI Score</span>
              <span className="stock-metric-value">{recommendationScore}</span>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default StockHeaderStrip;