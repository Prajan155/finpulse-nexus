import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Trash2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  MessageCircleMore,
  Scale,
} from "lucide-react";
import useStockQuote from "../../hooks/useStockQuote";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import { formatPrice, formatPercent } from "../../utils/formatters";
import { getRecommendation } from "../../api/stocks";

function getChangeClass(change) {
  const value = Number(change);
  if (Number.isNaN(value)) return "neutral";
  if (value > 0) return "positive";
  if (value < 0) return "negative";
  return "neutral";
}

function getChangePrefix(change) {
  const value = Number(change);
  if (Number.isNaN(value)) return "";
  if (value > 0) return "+";
  return "";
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

function getSignalTone(label) {
  const value = (label || "").toUpperCase();

  if (value.includes("STRONG BUY")) {
    return {
      summary: "High conviction bullish setup",
      reason: "Momentum and scoring are both strongly supportive.",
      risk: "Watch for near-term overheating after sharp moves.",
      action: "Best used as a priority watch candidate.",
    };
  }

  if (value.includes("BUY")) {
    return {
      summary: "Constructive bullish structure",
      reason: "Buyers still have the edge with favorable trend behavior.",
      risk: "Short pullbacks can happen inside the uptrend.",
      action: "Good candidate to monitor for continuation entries.",
    };
  }

  if (value.includes("HOLD")) {
    return {
      summary: "Balanced and undecided setup",
      reason: "Signals are mixed and conviction is not strong enough yet.",
      risk: "Can drift sideways without clear momentum.",
      action: "Wait for breakout or stronger fundamental confirmation.",
    };
  }

  if (value.includes("SELL")) {
    return {
      summary: "Weak structure with caution",
      reason: "Risk pressure is rising and trend quality is deteriorating.",
      risk: "Further downside can follow if support breaks.",
      action: "Keep on tight watch unless momentum improves.",
    };
  }

  return {
    summary: "Developing watchlist setup",
    reason: "The model does not yet have a dominant directional edge.",
    risk: "Signals can change quickly in this phase.",
    action: "Track price action before taking a stronger view.",
  };
}

function buildFirePulseInsight({ quoteData, recommendationData }) {
  const label = recommendationData?.label || recommendationData?.recommendation;
  const score = Number(
    recommendationData?.score ??
      recommendationData?.composite_score ??
      recommendationData?.rating_score
  );
  const change = Number(quoteData?.changePercent);

  if (label?.includes("STRONG BUY")) {
    return "Conviction is strong. Momentum and internal scoring are heavily bullish.";
  }

  if (label?.includes("BUY")) {
    if (change < 0) {
      return "Short-term dip inside a bullish structure. Potential entry zone.";
    }
    return "Buyers still in control. Trend strength remains favorable.";
  }

  if (label?.includes("HOLD")) {
    return "Balanced setup. Wait for stronger confirmation.";
  }

  if (label?.includes("SELL")) {
    return "Risk increasing. Needs caution unless momentum shifts.";
  }

  if (!Number.isNaN(score)) {
    if (score >= 8) return "High quality setup across multiple factors.";
    if (score >= 6) return "Constructive setup with moderate upside.";
    if (score >= 4) return "Mixed signals. Not a clear direction.";
    return "Weak structure dominating right now.";
  }

  if (change > 1.5) return "Momentum heating up today.";
  if (change < -1.5) return "Selling pressure visible.";

  return "Still developing. Keep this on watch.";
}

function enhanceWithPortfolioInsight(baseText, item) {
  if (item?.highCorrelation) {
    return `${baseText} Correlation versus your current portfolio is elevated, so diversification benefit looks weaker.`;
  }

  if (item?.lowCorrelationCandidate) {
    return `${baseText} This also looks like a lower-correlation candidate, which strengthens diversification value.`;
  }

  if (item?.portfolioTag === "overlap") {
    return `${baseText} This already overlaps with your portfolio and may deepen concentration.`;
  }

  if (item?.portfolioTag === "diversifier") {
    return `${baseText} This looks like a cleaner portfolio-fit candidate and may improve diversification.`;
  }

  if (item?.portfolioTag === "risk_add") {
    return `${baseText} Right now this may add risk without enough conviction compared to stronger watchlist names.`;
  }

  return baseText;
}

function getPortfolioFitLabel(item) {
  if (item?.highCorrelation) return "High correlation";
  if (item?.lowCorrelationCandidate) return "Low correlation";
  if (item?.portfolioTag === "overlap") return "Portfolio overlap";
  if (item?.portfolioTag === "diversifier") return "Diversification fit";
  if (item?.portfolioTag === "risk_add") return "Risk add";
  return "Watchlist fit";
}

function WatchlistCard({ item, onRemove, setSelectedSymbol, setActivePage }) {
  const symbol = item.symbol;
  const { data, loading, error } = useStockQuote(symbol);

  const [recommendation, setRecommendation] = useState(null);
  const [recommendationLoading, setRecommendationLoading] = useState(true);
  const [recommendationError, setRecommendationError] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function loadRecommendation() {
      try {
        setRecommendationLoading(true);
        setRecommendationError("");
        const result = await getRecommendation(symbol);
        if (!ignore) {
          setRecommendation(result);
        }
      } catch (err) {
        if (!ignore) {
          setRecommendationError(err.message || "Failed to load recommendation");
        }
      } finally {
        if (!ignore) {
          setRecommendationLoading(false);
        }
      }
    }

    if (symbol) {
      loadRecommendation();
    }

    return () => {
      ignore = true;
    };
  }, [symbol]);

  const handleOpen = () => {
    setSelectedSymbol?.(symbol);
    setActivePage?.("dashboard");
  };

  const handleCompare = () => {
    if (!symbol) return;
    setSelectedSymbol?.(symbol);
    setActivePage?.("compare");
  };

  const handleRemove = async () => {
    await onRemove(symbol);
  };

  const quoteData = {
    ...data,
    name: item?.name || data?.name,
    price: item?.price ?? data?.price,
    change: item?.change ?? data?.change,
    changePercent: item?.changePercent ?? data?.changePercent,
  };

  const recommendationData = {
    ...recommendation,
    label:
      item?.recommendation ||
      recommendation?.label ||
      recommendation?.recommendation,
    recommendation:
      item?.recommendation ||
      recommendation?.recommendation ||
      recommendation?.label,
    score:
      item?.score ??
      recommendation?.score ??
      recommendation?.composite_score ??
      recommendation?.rating_score,
  };

  const changeClass = getChangeClass(quoteData?.change);
  const changePrefix = getChangePrefix(quoteData?.change);
  const percentPrefix = getChangePrefix(quoteData?.changePercent);

  const recommendationLabel =
    recommendationData?.label || recommendationData?.recommendation || "WATCH";
  const recommendationClass = getRecommendationClass(recommendationLabel);

  const firePulseInsight = useMemo(
    () =>
      enhanceWithPortfolioInsight(
        buildFirePulseInsight({
          quoteData,
          recommendationData,
        }),
        item
      ),
    [quoteData, recommendationData, item]
  );

  const detailTone = useMemo(
    () => getSignalTone(recommendationLabel),
    [recommendationLabel]
  );

  const scoreValue = Number(recommendationData?.score);
  const hasScore = Number.isFinite(scoreValue);
  const confidenceWidth = hasScore
    ? `${Math.max(0, Math.min(100, (scoreValue / 10) * 100))}%`
    : "38%";

  const fitScore = Number(item?.fitScore);
  const hasFitScore = Number.isFinite(fitScore);

  return (
    <article className="section-card watchlist-card premium-card">
      <div className="watchlist-card-top">
        <div>
          <p className="watchlist-card-symbol">{symbol}</p>
          <p
            className="watchlist-card-meta"
            title={quoteData?.name || "Saved for tracking"}
          >
            {quoteData?.name || "Saved for tracking"}
          </p>
        </div>

        <span className={`watchlist-badge ${recommendationClass}`}>
          {recommendationLoading ? "..." : recommendationLabel}
        </span>
      </div>

      {loading && (
        <div className="watchlist-card-state">
          <LoadingSpinner />
        </div>
      )}

      {error && (
        <div className="watchlist-card-state">
          <ErrorMessage message="Failed to load quote" />
        </div>
      )}

      {!loading && !error && (
        <div className="watchlist-quote-grid">
          <div className="watchlist-quote-block">
            <span className="watchlist-quote-label">Price</span>
            <strong className="watchlist-quote-value">
              {formatPrice(quoteData?.price)}
            </strong>
          </div>

          <div className="watchlist-quote-block">
            <span className="watchlist-quote-label">Change</span>
            <strong className={`watchlist-quote-value ${changeClass}`}>
              {changePrefix}
              {formatPrice(quoteData?.change)}
            </strong>
          </div>

          <div className="watchlist-quote-block">
            <span className="watchlist-quote-label">Change %</span>
            <strong className={`watchlist-quote-value ${changeClass}`}>
              {percentPrefix}
              {formatPercent(quoteData?.changePercent)}
            </strong>
          </div>
        </div>
      )}

      <div className="watchlist-firepulse-card premium-firepulse">
        <div className="watchlist-firepulse-header">
          <div className="watchlist-firepulse-avatar glow">◉</div>

          <div className="watchlist-firepulse-title-wrap">
            <p className="watchlist-firepulse-kicker">FirePulse AI</p>
            <h4 className="watchlist-firepulse-title">Insight on {symbol}</h4>
          </div>

          <Sparkles size={16} className="watchlist-firepulse-icon" />
        </div>

        <div className="watchlist-firepulse-summary-row">
          <span className="watchlist-firepulse-summary-pill">
            <MessageCircleMore size={14} />
            {detailTone.summary}
          </span>

          <span className={`watchlist-fit-pill ${item?.portfolioTag || "neutral"}`}>
            {getPortfolioFitLabel(item)}
          </span>
        </div>

        <p className="firepulse-text">
          {expanded || firePulseInsight.length <= 110
            ? firePulseInsight
            : `${firePulseInsight.slice(0, 110)}...`}
        </p>

        <div className="watchlist-firepulse-actions-row">
          <button
            type="button"
            className="firepulse-toggle"
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? "Show less" : "Read more"}
          </button>

          <button
            type="button"
            className="firepulse-detail-toggle"
            onClick={() => setPanelOpen((prev) => !prev)}
          >
            {panelOpen ? (
              <>
                Hide why <ChevronUp size={15} />
              </>
            ) : (
              <>
                Why this stock <ChevronDown size={15} />
              </>
            )}
          </button>
        </div>

        <div className="confidence-meta-row">
          <span className="confidence-label">FirePulse confidence</span>
          <span className="confidence-score">
            {hasScore ? `${scoreValue.toFixed(1)}/10` : "Model active"}
          </span>
        </div>

        <div className="confidence-bar">
          <div className="confidence-fill" style={{ width: confidenceWidth }} />
        </div>

        <div className="confidence-meta-row">
          <span className="confidence-label">Portfolio fit</span>
          <span className="confidence-score">
            {hasFitScore ? `${fitScore.toFixed(1)}/10` : "—"}
          </span>
        </div>

        {panelOpen && (
          <div className="firepulse-detail-panel">
            <div className="firepulse-detail-item">
              <span className="firepulse-detail-label">Why</span>
              <p>{detailTone.reason}</p>
            </div>

            <div className="firepulse-detail-item">
              <span className="firepulse-detail-label">Risk</span>
              <p>{detailTone.risk}</p>
            </div>

            <div className="firepulse-detail-item">
              <span className="firepulse-detail-label">Watch for</span>
              <p>{detailTone.action}</p>
            </div>

            <div className="firepulse-detail-item">
              <span className="firepulse-detail-label">Portfolio fit</span>
              <p>
                {item?.highCorrelation
                  ? "This name is meaningfully correlated with your current holdings, so diversification benefit may be limited."
                  : item?.lowCorrelationCandidate
                  ? "This name looks lower correlation against your portfolio, which improves diversification quality."
                  : item?.portfolioTag === "overlap"
                  ? "This symbol is already present in your portfolio, so adding more could increase concentration."
                  : item?.portfolioTag === "diversifier"
                  ? "This symbol is not currently in your portfolio and appears to be a cleaner diversification candidate."
                  : item?.portfolioTag === "risk_add"
                  ? "This watchlist idea is lower conviction right now, so it may add risk before it adds value."
                  : "This name is on watch, but portfolio fit is currently neutral."}
              </p>
            </div>

            <div className="firepulse-detail-item">
              <span className="firepulse-detail-label">Correlation</span>
              <p>
                {Number.isFinite(Number(item?.highestCorrelation))
                  ? `Highest portfolio correlation: ${Number(
                      item.highestCorrelation
                    ).toFixed(2)}`
                  : "Correlation data is still being evaluated."}
              </p>
            </div>
          </div>
        )}

        {recommendationError ? (
          <p className="watchlist-firepulse-footnote">
            Recommendation model unavailable right now.
          </p>
        ) : (
          <p className="watchlist-firepulse-footnote">
            Signal: <strong>{recommendationLabel}</strong>
            {hasScore ? ` • Score ${scoreValue.toFixed(1)}` : ""}
          </p>
        )}
      </div>

      <div className="watchlist-card-actions">
        <button
          type="button"
          className="watchlist-action-btn premium open"
          onClick={handleOpen}
        >
          <Eye size={16} />
          Open
        </button>

        <button
          type="button"
          className="watchlist-action-btn premium compare"
          onClick={handleCompare}
        >
          <Scale size={16} />
          Compare
        </button>

        <button
          type="button"
          className="watchlist-action-btn premium remove"
          onClick={handleRemove}
        >
          <Trash2 size={16} />
          Remove
        </button>
      </div>
    </article>
  );
}

export default WatchlistCard;