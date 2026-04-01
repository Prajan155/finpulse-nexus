// WatchlistCard.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Trash2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  MessageCircleMore,
  Scale,
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  Flame,
} from "lucide-react";
import useStockQuote from "../../hooks/useStockQuote";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import { formatPrice, formatPercent } from "../../utils/formatters";
import { getRecommendation } from "../../api/stocks";
import AppButton from "../common/AppButton";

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

function getTonePalette(recommendationLabel, change) {
  const label = String(recommendationLabel || "").toUpperCase();
  const numericChange = Number(change);

  if (label.includes("STRONG BUY")) {
    return {
      border: "rgba(34,197,94,0.26)",
      badgeBg: "rgba(34,197,94,0.12)",
      badgeText: "#86efac",
      icon: <span style={{ fontSize: 26 }}>🔥</span>,
    };
  }

  if (label.includes("BUY")) {
    return {
      border: "rgba(59,130,246,0.26)",
      badgeBg: "rgba(59,130,246,0.12)",
      badgeText: "#93c5fd",
      icon: <span style={{ fontSize: 26 }}>📈</span>,
    };
  }

  if (label.includes("SELL")) {
    return {
      border: "rgba(239,68,68,0.22)",
      badgeBg: "rgba(239,68,68,0.12)",
      badgeText: "#fca5a5",
      icon: <span style={{ fontSize: 26 }}>📉</span>,
    };
  }

  if (numericChange < 0) {
    return {
      border: "rgba(249,115,22,0.24)",
      badgeBg: "rgba(249,115,22,0.12)",
      badgeText: "#fdba74",
      icon: <ShieldAlert size={14} />,
    };
  }

  return {
    border: "rgba(56,189,248,0.2)",
    badgeBg: "rgba(56,189,248,0.12)",
    badgeText: "#7dd3fc",
    icon: <Sparkles size={14} />,
  };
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

    if (!symbol) return undefined;

    const timer = setTimeout(() => {
      loadRecommendation();
    }, 250);

    return () => {
      ignore = true;
      clearTimeout(timer);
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
  const fitWidth = hasFitScore
    ? `${Math.max(0, Math.min(100, (fitScore / 10) * 100))}%`
    : "32%";

  const palette = getTonePalette(recommendationLabel, quoteData?.changePercent);

  return (
    <article
      className="section-card watchlist-card premium-card"
      style={{ borderColor: palette.border }}
    >
      <div className="watchlist-card-inner">
        <div className="watchlist-card-top-premium">
          <div className="watchlist-card-top-main">
            <div className="watchlist-card-heading-wrap">
              <h3 className="watchlist-card-symbol">{symbol}</h3>

              <div
                className="watchlist-card-ai-pill"
                style={{
                  background: palette.badgeBg,
                  borderColor: palette.border,
                  color: palette.badgeText,
                }}
              >
                {palette.icon}
                <span>FirePulse</span>
              </div>
            </div>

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
          <div className="watchlist-quote-grid premium-watchlist-quote-grid">
            <div className="watchlist-quote-block premium-watchlist-quote-block">
              <span className="watchlist-quote-label">Price</span>
              <strong className="watchlist-quote-value">
                {formatPrice(quoteData?.price)}
              </strong>
            </div>

            <div className="watchlist-quote-block premium-watchlist-quote-block">
              <span className="watchlist-quote-label">Change</span>
              <strong className={`watchlist-quote-value ${changeClass}`}>
                {changePrefix}
                {formatPrice(quoteData?.change)}
              </strong>
            </div>

            <div className="watchlist-quote-block premium-watchlist-quote-block">
              <span className="watchlist-quote-label">Change %</span>
              <strong className={`watchlist-quote-value ${changeClass}`}>
                {percentPrefix}
                {formatPercent(quoteData?.changePercent)}
              </strong>
            </div>
          </div>
        )}

        <div
          className="watchlist-firepulse-card premium-firepulse"
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 24,
            border: "1px solid rgba(96,165,250,0.14)",
            background:
              "linear-gradient(135deg, rgba(5, 14, 32, 0.98), rgba(4, 26, 56, 0.96) 54%, rgba(19, 48, 92, 0.92))",
            boxShadow:
              "0 18px 40px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.03)",
            padding: 22,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              background:
                "radial-gradient(circle at 8% 10%, rgba(249,115,22,0.22), transparent 20%), radial-gradient(circle at 88% 8%, rgba(59,130,246,0.18), transparent 24%), linear-gradient(90deg, transparent, rgba(255,255,255,0.02), transparent)",
            }}
          />

          <div style={{ position: "relative", zIndex: 1 }}>
            <div
              className="watchlist-firepulse-header"
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 14,
                marginBottom: 18,
              }}
            >
              <div
                className="watchlist-firepulse-avatar glow"
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  display: "grid",
                  placeItems: "center",
                  color: "#fff",
                  background:
                    "linear-gradient(135deg, rgba(249,115,22,0.96), rgba(59,130,246,0.94))",
                  boxShadow:
                    "0 16px 34px rgba(249,115,22,0.22), 0 10px 24px rgba(59,130,246,0.18)",
                  flexShrink: 0,
                }}
              >
                <Flame size={24} />
              </div>

              <div className="watchlist-firepulse-title-wrap" style={{ flex: 1 }}>
                <p
                  className="watchlist-firepulse-kicker"
                  style={{
                    margin: "0 0 6px",
                    color: "#8ec5ff",
                    fontSize: 12,
                    fontWeight: 800,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                  }}
                >
                  FirePulse AI
                </p>

                <h4
                  className="watchlist-firepulse-title"
                  style={{
                    margin: 0,
                    color: "#f8fafc",
                    fontSize: 26,
                    fontWeight: 800,
                    letterSpacing: "-0.03em",
                    lineHeight: 1.1,
                  }}
                >
                  Insight on {symbol}
                </h4>
              </div>

              <Sparkles
                size={18}
                className="watchlist-firepulse-icon"
                style={{ color: "#cbd5e1", flexShrink: 0, marginTop: 6 }}
              />
            </div>

            <div
              className="watchlist-firepulse-summary-row"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                flexWrap: "wrap",
                marginBottom: 18,
              }}
            >
              <span
                className="watchlist-firepulse-summary-pill"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 14px",
                  borderRadius: 999,
                  background: "rgba(37,99,235,0.12)",
                  border: "1px solid rgba(59,130,246,0.18)",
                  color: "#dbeafe",
                  fontWeight: 700,
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.03)",
                }}
              >
                <MessageCircleMore size={14} />
                {detailTone.summary}
              </span>

              <span
                className={`watchlist-fit-pill ${item?.portfolioTag || "neutral"}`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 14px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "#e2e8f0",
                  fontWeight: 700,
                }}
              >
                {getPortfolioFitLabel(item)}
              </span>
            </div>

            <p
              className="firepulse-text"
              style={{
                margin: 0,
                color: "#e2e8f0",
                fontSize: 17,
                lineHeight: 1.72,
              }}
            >
              {expanded || firePulseInsight.length <= 110
                ? firePulseInsight
                : `${firePulseInsight.slice(0, 110)}...`}
            </p>

            <div
              className="watchlist-firepulse-actions-row"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                flexWrap: "wrap",
                marginTop: 16,
              }}
            >
              <button
                type="button"
                className="firepulse-toggle"
                onClick={() => setExpanded((prev) => !prev)}
                style={{
                  border: "none",
                  background: "transparent",
                  color: "#8ec5ff",
                  fontWeight: 800,
                  fontSize: 15,
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                {expanded ? "Show less" : "Read more"}
              </button>

              <button
                type="button"
                className="firepulse-detail-toggle"
                onClick={() => setPanelOpen((prev) => !prev)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  border: "none",
                  background: "transparent",
                  color: "#8ec5ff",
                  fontWeight: 800,
                  fontSize: 15,
                  cursor: "pointer",
                  padding: 0,
                }}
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

            <div
              className="watchlist-progress-stack"
              style={{ marginTop: 18, display: "grid", gap: 14 }}
            >
              <div className="watchlist-progress-group">
                <div
                  className="confidence-meta-row"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    marginBottom: 8,
                  }}
                >
                  <span
                    className="confidence-label"
                    style={{
                      color: "#cbd5e1",
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    FirePulse confidence
                  </span>
                  <span
                    className="confidence-score"
                    style={{
                      color: "#f8fafc",
                      fontWeight: 800,
                      fontSize: 14,
                    }}
                  >
                    {hasScore ? `${scoreValue.toFixed(1)}/10` : "Model active"}
                  </span>
                </div>

                <div
                  className="confidence-bar"
                  style={{
                    width: "100%",
                    height: 11,
                    borderRadius: 999,
                    background: "rgba(148,163,184,0.14)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    className="confidence-fill"
                    style={{
                      width: confidenceWidth,
                      height: "100%",
                      borderRadius: 999,
                      background:
                        "linear-gradient(90deg, rgba(34,197,94,0.95), rgba(59,130,246,0.95))",
                      boxShadow:
                        "0 0 16px rgba(59,130,246,0.22), 0 0 10px rgba(34,197,94,0.16)",
                    }}
                  />
                </div>
              </div>

              <div className="watchlist-progress-group">
                <div
                  className="confidence-meta-row"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    marginBottom: 8,
                  }}
                >
                  <span
                    className="confidence-label"
                    style={{
                      color: "#cbd5e1",
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    Portfolio fit
                  </span>
                  <span
                    className="confidence-score"
                    style={{
                      color: "#f8fafc",
                      fontWeight: 800,
                      fontSize: 14,
                    }}
                  >
                    {hasFitScore ? `${fitScore.toFixed(1)}/10` : "—"}
                  </span>
                </div>

                <div
                  className="confidence-bar confidence-bar-fit"
                  style={{
                    width: "100%",
                    height: 11,
                    borderRadius: 999,
                    background: "rgba(148,163,184,0.14)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    className="confidence-fill confidence-fill-fit"
                    style={{
                      width: fitWidth,
                      height: "100%",
                      borderRadius: 999,
                      background:
                        "linear-gradient(90deg, rgba(59,130,246,0.95), rgba(249,115,22,0.95))",
                      boxShadow:
                        "0 0 16px rgba(249,115,22,0.18), 0 0 10px rgba(59,130,246,0.18)",
                    }}
                  />
                </div>
              </div>
            </div>

            {panelOpen && (
              <div
                className="firepulse-detail-panel"
                style={{
                  marginTop: 18,
                  padding: 18,
                  borderRadius: 20,
                  border: "1px solid rgba(148,163,184,0.1)",
                  background: "rgba(15,23,42,0.44)",
                  display: "grid",
                  gap: 16,
                }}
              >
                <div className="firepulse-detail-item">
                  <span
                    className="firepulse-detail-label"
                    style={{
                      display: "block",
                      marginBottom: 8,
                      color: "#8ec5ff",
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                    }}
                  >
                    Why
                  </span>
                  <p style={{ margin: 0, color: "#e2e8f0", fontSize: 16, lineHeight: 1.65 }}>
                    {detailTone.reason}
                  </p>
                </div>

                <div className="firepulse-detail-item">
                  <span
                    className="firepulse-detail-label"
                    style={{
                      display: "block",
                      marginBottom: 8,
                      color: "#8ec5ff",
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                    }}
                  >
                    Risk
                  </span>
                  <p style={{ margin: 0, color: "#e2e8f0", fontSize: 16, lineHeight: 1.65 }}>
                    {detailTone.risk}
                  </p>
                </div>

                <div className="firepulse-detail-item">
                  <span
                    className="firepulse-detail-label"
                    style={{
                      display: "block",
                      marginBottom: 8,
                      color: "#8ec5ff",
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                    }}
                  >
                    Watch for
                  </span>
                  <p style={{ margin: 0, color: "#e2e8f0", fontSize: 16, lineHeight: 1.65 }}>
                    {detailTone.action}
                  </p>
                </div>

                <div className="firepulse-detail-item">
                  <span
                    className="firepulse-detail-label"
                    style={{
                      display: "block",
                      marginBottom: 8,
                      color: "#8ec5ff",
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                    }}
                  >
                    Portfolio fit
                  </span>
                  <p style={{ margin: 0, color: "#e2e8f0", fontSize: 16, lineHeight: 1.65 }}>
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
                  <span
                    className="firepulse-detail-label"
                    style={{
                      display: "block",
                      marginBottom: 8,
                      color: "#8ec5ff",
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                    }}
                  >
                    Correlation
                  </span>
                  <p style={{ margin: 0, color: "#e2e8f0", fontSize: 16, lineHeight: 1.65 }}>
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
              <p
                className="watchlist-firepulse-footnote"
                style={{
                  margin: "18px 0 0",
                  color: "#cbd5e1",
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                Recommendation model unavailable right now.
              </p>
            ) : (
              <p
                className="watchlist-firepulse-footnote"
                style={{
                  margin: "18px 0 0",
                  color: "#94a3b8",
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                Signal: <strong style={{ color: "#f8fafc" }}>{recommendationLabel}</strong>
                {hasScore ? ` • Score ${scoreValue.toFixed(1)}` : ""}
              </p>
            )}
          </div>
        </div>

        <div className="action-row watchlist-card-actions">
          <AppButton onClick={handleOpen}>
            <Eye size={16} />
            Open
          </AppButton>

          <AppButton variant="secondary" onClick={handleCompare}>
            <Scale size={16} />
            Compare
          </AppButton>

          <AppButton variant="danger" onClick={handleRemove}>
            <Trash2 size={16} />
            Remove
          </AppButton>
        </div>
      </div>
    </article>
  );
}

export default WatchlistCard;