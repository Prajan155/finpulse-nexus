import { memo } from "react";
import useStockQuote from "../../hooks/useStockQuote";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import { formatCurrency } from "../../utils/currency";

function getTrendTone(value) {
  if (!Number.isFinite(value)) return "neutral";
  if (value > 0) return "positive";
  if (value < 0) return "negative";
  return "neutral";
}

function formatPercentDisplay(value) {
  if (!Number.isFinite(Number(value))) return "N/A";
  const num = Number(value);
  return `${num > 0 ? "+" : num < 0 ? "-" : ""}${Math.abs(num).toFixed(2)}%`;
}

function StockSummaryCard({ selectedSymbol }) {
  const { quote: data, loading, error } = useStockQuote(selectedSymbol);

  const price = data?.price ?? null;
  const change = data?.change ?? null;
  const changePercent = data?.changePercent ?? null;

  const symbol = data?.symbol ?? selectedSymbol ?? "N/A";
  const currency = data?.currency ?? (symbol?.endsWith(".NS") ? "INR" : "USD");

  const companyName =
    data?.name ||
    data?.company_name ||
    data?.longName ||
    data?.shortName ||
    "Selected Stock";

  const tone = getTrendTone(change);
  const signalStrength = Math.min(Math.abs(Number(changePercent) || 0), 100);

  return (
    <section
      className={`section-card stock-summary-section premium-summary premium-summary-v2 ultra-summary-card ${tone}`}
    >
      <div className="section-header premium-section-header ultra-summary-header">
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

      {!loading && !error && data && (
        <>
          <div className="summary-main-grid ultra-summary-main-grid">
            <div className="summary-symbol-card premium-summary-symbol-card ultra-summary-symbol-card">
              <span className="summary-label">Tracked Symbol</span>
              <strong className="summary-symbol">{symbol}</strong>
              <span className="summary-company-name">{companyName}</span>

              <div className="summary-symbol-glow-bar" />

              <div className="summary-symbol-support">
                <div className="summary-support-pill">
                  <span>Asset</span>
                  <strong>Equity</strong>
                </div>
                <div className="summary-support-pill">
                  <span>Currency</span>
                  <strong>{currency}</strong>
                </div>
              </div>
            </div>

            <div className="summary-right ultra-summary-right">
              <div className="summary-metric premium-summary-metric ultra-summary-metric">
                <span className="summary-metric-kicker">Current Price</span>
                <strong className="summary-metric-value">
                  {Number.isFinite(price) ? formatCurrency(price, currency) : "N/A"}
                </strong>
              </div>

              <div
                className={`summary-metric premium-summary-metric ultra-summary-metric ${tone}`}
              >
                <span className="summary-metric-kicker">Net Change</span>
                <strong className="summary-metric-value">
                  {Number.isFinite(change) ? formatCurrency(change, currency) : "N/A"}
                </strong>
              </div>

              <div
                className={`summary-metric premium-summary-metric ultra-summary-metric ${tone}`}
              >
                <span className="summary-metric-kicker">Change %</span>
                <strong className="summary-metric-value">
                  {Number.isFinite(changePercent) ? formatPercentDisplay(changePercent) : "N/A"}
                </strong>
              </div>
            </div>
          </div>

          <div className="summary-bottom ultra-summary-bottom">
            <div className="summary-ai-note ultra-summary-ai-note">
              <div className="summary-ai-header">
                <span className="signal-label">FirePulse Signal</span>
              </div>

              <div className={`summary-signal-message ${tone}`}>
                {tone === "positive"
                  ? "Uptrend structure intact"
                  : tone === "negative"
                  ? "Short-term weakness detected"
                  : "Sideways consolidation phase"}
              </div>

              <div className="summary-signal-subtext">
                {tone === "positive" &&
                  "Buy-side control remains visible with favorable short-term momentum."}
                {tone === "negative" &&
                  "Price action is under pressure. Watch confirmation before adding exposure."}
                {tone === "neutral" &&
                  "The stock is consolidating with no clear directional edge yet."}
              </div>

              <div className="summary-strength summary-strength-inline">
                <div className="strength-header">
                  <span>Signal Strength</span>
                  <span>{Number.isFinite(Number(changePercent)) ? `${Math.round(signalStrength)}%` : "0%"}</span>
                </div>

                <div className="strength-bar">
                  <div
                    className={`strength-fill ${tone}`}
                    style={{ width: `${signalStrength}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default memo(StockSummaryCard);