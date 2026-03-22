import useStockQuote from "../../hooks/useStockQuote";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import { formatCurrency } from "../../utils/currency";

function formatNumber(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "N/A";
  return num.toFixed(2);
}

function getTrendTone(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "neutral";
  if (num > 0) return "positive";
  if (num < 0) return "negative";
  return "neutral";
}

function StockSummaryCard({ selectedSymbol }) {
  const { data, loading, error } = useStockQuote(selectedSymbol);

  const price =
    data?.price ??
    data?.current_price ??
    data?.regularMarketPrice ??
    0;

  const change =
    data?.change ??
    data?.price_change ??
    data?.regularMarketChange ??
    0;

  const previousClose = price - change;

  const calculatedChangePercent =
    previousClose !== 0 ? (change / previousClose) * 100 : 0;

  const finalChangePercent =
    data?.change_percent ??
    data?.percent_change ??
    data?.changePercent ??
    data?.regularMarketChangePercent ??
    calculatedChangePercent;

  const symbol =
    data?.symbol ??
    data?.ticker ??
    selectedSymbol ??
    "N/A";

  const currency =
    data?.currency ??
    data?.financialCurrency ??
    "INR";

  const companyName =
    data?.name ??
    data?.company_name ??
    data?.longName ??
    data?.shortName ??
    "Selected Stock";

  const tone = getTrendTone(change);

  return (
    <section className={`section-card stock-summary-section premium-summary premium-summary-v2 ${tone}`}>
      <div className="section-header premium-section-header">
        <div>
          <span className="section-kicker">Market Snapshot</span>
          <h2>Stock Summary</h2>
        </div>
        <span className={`summary-status-pill ${tone}`}>
          {tone === "positive"
            ? "Bullish move"
            : tone === "negative"
            ? "Pressure"
            : "Flat session"}
        </span>
      </div>

      {loading && <LoadingSpinner text="Loading stock summary..." />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && (
        <div className="summary-grid premium-summary-grid">
          <div className="summary-symbol-card premium-summary-symbol-card">
            <span className="summary-label">Tracked Symbol</span>
            <strong className="summary-symbol">{symbol}</strong>
            <span className="summary-company-name">{companyName}</span>
          </div>

          <div className="summary-metrics premium-summary-metric metric-animate">
            <div className="summary-metric premium-summary-metric">
              <span>Current Price</span>
              <strong>{formatCurrency(price, currency)}</strong>
            </div>

            <div className={`summary-metric premium-summary-metric ${tone}`}>
              <span>Net Change</span>
              <strong>{formatCurrency(change, currency)}</strong>
            </div>

            <div className={`summary-metric premium-summary-metric ${tone}`}>
              <span>Change %</span>
              <strong>{formatNumber(finalChangePercent)}%</strong>
            </div> 
          </div>
          <div className="summary-ai-note">
            <strong>FirePulse Signal:</strong>{" "}
            {tone === "positive"
              ? "Uptrend structure intact."
              : tone === "negative"
              ? "Short-term weakness detected."
              : "Sideways consolidation phase."}
          </div>
        </div>
      )}
    </section>
  );
}

export default StockSummaryCard;