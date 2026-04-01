import { memo } from "react";
import useRecommendation from "../../hooks/useRecommendation";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import AppButton from "../common/AppButton";

function formatNumber(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "N/A";
  return num.toFixed(2);
}

function formatPercent(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "N/A";
  return `${num > 0 ? "+" : num < 0 ? "-" : ""}${Math.abs(num).toFixed(2)}%`;
}

function formatConfidence(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "N/A";
  return `${(num * 100).toFixed(0)}%`;
}

function getRecommendationTone(label) {
  if (!label) return "neutral";

  const value = String(label).toUpperCase();

  if (value.includes("STRONG BUY")) return "strong-buy";
  if (value.includes("BUY")) return "buy";
  if (value.includes("HOLD")) return "hold";
  if (value.includes("SELL")) return "sell";
  return "neutral";
}

function RecommendationCard({ selectedSymbol }) {
  const { data, loading, error } = useRecommendation(selectedSymbol);

  const label = data?.label || data?.recommendation || "N/A";
  const tone = getRecommendationTone(label);

  const verdictText =
    label.includes("BUY")
      ? "Momentum and fundamentals align. This looks like a strong accumulation zone."
      : label.includes("HOLD")
      ? "Signals are mixed. Better to wait for confirmation before adding exposure."
      : label.includes("SELL")
      ? "Risk-reward looks weak. Capital may be better deployed elsewhere."
      : "The current setup needs more confirmation before a directional move gains conviction.";

  return (
    <section
      className={`section-card recommendation-card premium-reco premium-reco-v2 ultra-reco-card ${tone}`}
    >
      <div className="section-header premium-section-header">
        <div>
          <span className="section-kicker">AI Decision Layer</span>
          <h2>FirePulse Recommendation</h2>
        </div>
      </div>

      {loading && (
        <div className="reco-loading-state premium-reco-loading-state">
          <LoadingSpinner text="FirePulse is analyzing the stock..." />
        </div>
      )}

      {error && <ErrorMessage message={error} />}

      {!loading && !error && data && (
        <>
          <div className="reco-hero premium-reco-hero ultra-reco-hero">
            <div className="reco-hero-left">
              <div className={`reco-label premium-reco-label ${tone}`}>
                {label}
              </div>
              <div className="reco-score">
                Composite Score: {formatNumber(data.score)}
              </div>
            </div>

            <div className="reco-confidence premium-reco-confidence">
              <span>Confidence</span>
              <strong>{formatConfidence(data.confidence)}</strong>
            </div>
          </div>

          <div className="reco-metrics premium-reco-metrics ultra-reco-metrics">
            <div className="reco-metric premium-reco-metric metric-animate">
              <span>Current Price</span>
              <strong>{formatNumber(data.current_price || data.price)}</strong>
            </div>

            <div className="reco-metric premium-reco-metric">
              <span>Target Price</span>
              <strong>{formatNumber(data.target_price || data.target)}</strong>
            </div>

            <div
              className={`reco-metric premium-reco-metric ${
                Number(data.upside_percent) >= 0 ? "positive" : "negative"
              }`}
            >
              <span>Upside</span>
              <strong>{formatPercent(data.upside_percent || data.upside)}</strong>
            </div>

            <div className="reco-metric premium-reco-metric">
              <span>Regime</span>
              <strong>{data.regime || "N/A"}</strong>
            </div>
          </div>

          <div className="reco-signals premium-reco-signals">
            {Object.entries(data.signals || {}).map(([key, value]) => {
              const chipTone = String(value).toLowerCase();

              return (
                <span key={key} className={`reco-chip tone-${chipTone}`}>
                  <span className="reco-chip-key">{key}</span>
                  <span className="reco-chip-value">{value}</span>
                </span>
              );
            })}
          </div>

          <div className={`reco-decision-box premium-firepulse-verdict ${tone}`}>
            <div className="reco-decision-head">
              <div className="reco-decision-badge">FirePulse AI</div>
              <div className="reco-decision-title-wrap">
                <div className="reco-decision-title">FirePulse Verdict</div>
                <div className="reco-decision-subtitle">AI conviction summary</div>
              </div>
            </div>

            <div className="reco-decision-content">
              <div className={`reco-decision-glow ${tone}`} />
              <p className="reco-decision-text">{verdictText}</p>
            </div>
          </div>

          <div className="reco-reasons-header">
            <div className="reco-reasons-heading-group">
              <span className="reco-reasons-kicker">AI reasoning</span>
              <h3>Key Insights</h3>
            </div>

            <span className="reco-reasons-badge">
              {(data.reasons || []).slice(0, 5).length} signals
            </span>
          </div>

          <div className="reco-reasons-list">
            {(data.reasons || []).slice(0, 5).map((reason, index) => (
              <div
                key={index}
                className="reco-reason-item premium-reco-reason-item"
              >
                <div className="reco-reason-index">{index + 1}</div>
                <div className="reco-reason-text">{reason}</div>
              </div>
            ))}
          </div>

          <div className="action-row reco-action-bar">
            <AppButton>Take Action</AppButton>
            <AppButton variant="secondary">View Analysis</AppButton>
          </div>
        </>
      )}
    </section>
  );
}

export default memo(RecommendationCard);