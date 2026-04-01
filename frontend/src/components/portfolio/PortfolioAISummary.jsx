import React, { useEffect, useMemo, useState } from "react";

function getSummaryItems(data) {
  if (!data) return [];

  const items = [];

  const riskLevel = String(data.risk_level || "").toLowerCase();
  if (riskLevel) {
    items.push({
      key: "risk",
      tone:
        riskLevel === "high"
          ? "alert"
          : riskLevel === "low"
          ? "positive"
          : "neutral",
      title: "Risk Profile",
      line: `Your portfolio currently reflects ${riskLevel} risk exposure.`,
    });
  }

  const sectorExposure = data?.sector_exposure || {};
  const sectorEntries = Object.entries(sectorExposure);

  if (sectorEntries.length) {
    const [topSector, rawTopWeight] = sectorEntries.sort((a, b) => b[1] - a[1])[0];
    const topWeight = Number(rawTopWeight);

    items.push({
      key: "sector",
      tone: topWeight >= 40 ? "alert" : "neutral",
      title: "Sector Concentration",
      line: `${topSector} is leading your allocation at ${topWeight.toFixed(1)}%.`,
    });
  }

  const diversificationScore = Number(data?.diversification_score);
  if (!Number.isNaN(diversificationScore)) {
    if (diversificationScore >= 0.65) {
      items.push({
        key: "diversification",
        tone: "positive",
        title: "Diversification",
        line: "Diversification is strong and absorbing risk well.",
      });
    } else if (diversificationScore >= 0.4) {
      items.push({
        key: "diversification",
        tone: "neutral",
        title: "Diversification",
        line: "Diversification is moderate and could be strengthened.",
      });
    } else {
      items.push({
        key: "diversification",
        tone: "alert",
        title: "Diversification",
        line: "Concentration risk is elevated across the portfolio.",
      });
    }
  }

  const totalReturn = Number(data?.total_return_percent);
  if (!Number.isNaN(totalReturn)) {
    if (totalReturn > 10) {
      items.push({
        key: "performance",
        tone: "positive",
        title: "Performance",
        line: "Portfolio performance is strong with constructive momentum.",
      });
    } else if (totalReturn > 0) {
      items.push({
        key: "performance",
        tone: "neutral",
        title: "Performance",
        line: "Portfolio is in profit, but upside remains moderate.",
      });
    } else {
      items.push({
        key: "performance",
        tone: "alert",
        title: "Performance",
        line: "Portfolio is currently underperforming deployed capital.",
      });
    }
  }

  return items;
}

function getAvatarMode(data, activeItem) {
  if (activeItem?.tone === "alert") return "alert";
  if (activeItem?.tone === "positive") return "happy";

  const riskLevel = String(data?.risk_level || "").toLowerCase();
  const diversificationScore = Number(data?.diversification_score);
  const portfolioScore = Number(data?.portfolio_score);

  if (riskLevel === "high" || diversificationScore < 0.35) return "alert";

  if (
    riskLevel === "low" &&
    diversificationScore >= 0.65 &&
    portfolioScore >= 6
  ) {
    return "happy";
  }

  return "neutral";
}

function getFirePulseMessage(activeItem, data) {
  if (!activeItem) {
    return "FirePulse is scanning your portfolio for performance, concentration, and risk signals.";
  }

  const totalReturn = Number(data?.total_return_percent);
  const diversificationScore = Number(data?.diversification_score);
  const riskLevel = String(data?.risk_level || "").toLowerCase();

  switch (activeItem.key) {
    case "risk":
      if (riskLevel === "low") {
        return "FirePulse sees a controlled setup right now. Risk is staying within a healthier operating range.";
      }
      if (riskLevel === "high") {
        return "FirePulse sees elevated exposure building up. Trimming volatility could reduce portfolio stress before it spreads.";
      }
      return "FirePulse sees balanced risk for now, but a few positions may still deserve closer monitoring.";

    case "sector":
      return "FirePulse sees a meaningful tilt toward one sector. That can help upside when trends work, but it also amplifies concentration risk.";

    case "diversification":
      if (diversificationScore >= 0.65) {
        return "FirePulse sees strong diversification. The portfolio should be better positioned to absorb shocks across individual holdings.";
      }
      if (diversificationScore >= 0.4) {
        return "FirePulse sees moderate diversification. A wider spread of conviction could improve resilience without diluting quality.";
      }
      return "FirePulse sees concentration getting too high. A weak pocket of the portfolio can now affect the whole structure too quickly.";

    case "performance":
      if (totalReturn > 10) {
        return "FirePulse sees strong momentum in the portfolio. Protect gains where needed, but let higher-quality winners keep working.";
      }
      if (totalReturn > 0) {
        return "FirePulse sees positive returns, though the edge is still modest. New additions should remain selective and disciplined.";
      }
      return "FirePulse sees returns under pressure. This is a good moment to review laggards, trim weaker conviction, and rebalance where needed.";

    default:
      return "FirePulse is tracking the latest portfolio signal.";
  }
}

function getBarWidth(item, data) {
  if (!item) return "40%";

  const sectorExposure = data?.sector_exposure || {};
  const sectorEntries = Object.entries(sectorExposure).sort((a, b) => b[1] - a[1]);
  const topSectorWeight = Number(sectorEntries?.[0]?.[1] || 0);

  switch (item.key) {
    case "risk":
      return `${Math.min(Math.max((Number(data?.risk_score) || 0) * 100, 8), 100)}%`;
    case "sector":
      return `${Math.min(Math.max(topSectorWeight, 10), 100)}%`;
    case "diversification":
      return `${Math.min(Math.max((Number(data?.diversification_score) || 0) * 100, 8), 100)}%`;
    case "performance":
      return `${Math.min(Math.max(Math.abs(Number(data?.total_return_percent) || 0), 8), 100)}%`;
    default:
      return "40%";
  }
}

function FirePulseAvatar({ mode, pulse = false }) {
  return (
    <div
      className={`firepulse-orb-shell firepulse-orb-${mode} ${
        pulse ? "firepulse-orb-pulse" : ""
      }`}
    >
      <div className="firepulse-orb-core">
        <span className="firepulse-flame">🔥</span>
      </div>
    </div>
  );
}

function PortfolioAISummary({ data }) {
  const items = useMemo(() => getSummaryItems(data), [data]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
  }, [items.length]);

  useEffect(() => {
    if (isPaused || items.length <= 1) return undefined;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 3400);

    return () => window.clearInterval(timer);
  }, [items.length, isPaused]);

  const activeItem = items[activeIndex] || null;
  const mode = useMemo(() => getAvatarMode(data, activeItem), [data, activeItem]);
  const firePulseMessage = useMemo(
    () => getFirePulseMessage(activeItem, data),
    [activeItem, data]
  );

  if (!items.length) return null;

  return (
    <section className="section-card portfolio-ai-card premium-ai-card v2-ai-card portfolio-ai-card-v3">
      <div className="ai-header-v3 portfolio-ai-header-v3">
        <div className="portfolio-ai-avatar-block interactive-firepulse-block">
          <FirePulseAvatar mode={mode} pulse />
        </div>

        <div className="portfolio-ai-title-wrap">
          <p className="section-kicker firepulse-kicker">FirePulse AI</p>
          <h3 className="firepulse-title">Portfolio Intelligence</h3>
          <p className="ai-sub">
            Real-time guidance on risk, diversification, and portfolio momentum
          </p>
        </div>
      </div>

      <div className="ai-live-box-v3 portfolio-ai-live-box-v3">
        <div className="ai-live-top">
          <span className="ai-live-badge">Live Insight</span>
          <span className="ai-live-topic">
            {activeItem?.title || "Portfolio Scan"}
          </span>
        </div>

        <p className="ai-live-message">{firePulseMessage}</p>
      </div>

      <div
        className="ai-grid-v2 portfolio-ai-grid-v3"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {items.map((item, i) => {
          const isActive = i === activeIndex;

          return (
            <button
              key={item.key}
              type="button"
              className={`ai-card-v2 portfolio-ai-signal-card ${item.tone} ${isActive ? "active" : ""}`}
              onClick={() => setActiveIndex(i)}
            >
              <div className="ai-card-header">
                <span className="ai-icon">{isActive ? "◉" : "⚡"}</span>
                <span className="ai-title">{item.title}</span>
              </div>

              <p className="ai-line">{item.line}</p>

              <div className="ai-bar">
                <div
                  className="ai-bar-fill"
                  style={{ width: getBarWidth(item, data) }}
                />
              </div>

              {isActive && <span className="ai-active-dot" />}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default PortfolioAISummary;