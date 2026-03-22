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
      line: `Your portfolio currently reflects ${riskLevel} risk.`,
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
      line: `${topSector} dominates your allocation at ${topWeight.toFixed(1)}%.`,
    });
  }

  const diversificationScore = Number(data?.diversification_score);
  if (!Number.isNaN(diversificationScore)) {
    if (diversificationScore >= 0.65) {
      items.push({
        key: "diversification",
        tone: "positive",
        title: "Diversification",
        line: "Diversification is strong and well balanced.",
      });
    } else if (diversificationScore >= 0.4) {
      items.push({
        key: "diversification",
        tone: "neutral",
        title: "Diversification",
        line: "Diversification is moderate — could be improved.",
      });
    } else {
      items.push({
        key: "diversification",
        tone: "alert",
        title: "Diversification",
        line: "High concentration risk detected.",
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
        line: "Portfolio performance is strong.",
      });
    } else if (totalReturn > 0) {
      items.push({
        key: "performance",
        tone: "neutral",
        title: "Performance",
        line: "Portfolio is slightly profitable.",
      });
    } else {
      items.push({
        key: "performance",
        tone: "alert",
        title: "Performance",
        line: "Portfolio is currently underperforming.",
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
    return "FirePulse is scanning your portfolio for risk, concentration, and performance signals.";
  }

  const totalReturn = Number(data?.total_return_percent);
  const diversificationScore = Number(data?.diversification_score);
  const riskLevel = String(data?.risk_level || "").toLowerCase();

  switch (activeItem.key) {
    case "risk":
      if (riskLevel === "low") {
        return "FirePulse says the current setup looks controlled. Risk is staying at a manageable level.";
      }
      if (riskLevel === "high") {
        return "FirePulse says exposure is heating up. Consider trimming volatility before it spreads across the portfolio.";
      }
      return "FirePulse says risk is balanced for now, but a few positions may still need closer monitoring.";

    case "sector":
      return "FirePulse says your portfolio is leaning heavily into one sector. That can amplify upside, but it also increases concentration risk.";

    case "diversification":
      if (diversificationScore >= 0.65) {
        return "FirePulse says diversification is working in your favor. Your portfolio has better shock absorption right now.";
      }
      if (diversificationScore >= 0.4) {
        return "FirePulse says the portfolio is moderately diversified, but adding variety could improve stability.";
      }
      return "FirePulse says concentration is too high. One weak area can now impact the whole portfolio too quickly.";

    case "performance":
      if (totalReturn > 10) {
        return "FirePulse says momentum is strong. Protect gains, but let winners breathe while trend quality stays healthy.";
      }
      if (totalReturn > 0) {
        return "FirePulse says you are in positive territory, but the edge is still modest. Stay selective with new additions.";
      }
      return "FirePulse says returns are under pressure. This is the right time to review laggards and rebalance conviction.";

    default:
      return "FirePulse is tracking the latest portfolio signal.";
  }
}

function FirePulseAvatar({ mode, pulse = false }) {
  return (
    <div
      className={`firepulse-avatar-shell firepulse-avatar-${mode} ${
        pulse ? "firepulse-avatar-pulse" : ""
      }`}
    >
      <div className="firepulse-avatar-body">
        <div className="firepulse-avatar-core">◉</div>
        <div className="firepulse-avatar-ring" />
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
    }, 3200);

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
    <section className="section-card portfolio-ai-card premium-ai-card interactive-ai-card">
      <div className="portfolio-ai-header premium-ai-header">
        <div className="portfolio-ai-avatar-block interactive-firepulse-block">
          <FirePulseAvatar mode={mode} pulse />
        </div>

        <div className="portfolio-ai-title-group">
          <p className="section-kicker">FirePulse AI</p>
          <h3>AI Portfolio Insights</h3>
          <p className="chart-subtitle">
            Real-time intelligence on risk, diversification, and performance signals
          </p>
        </div>
      </div>

      <div className="portfolio-ai-live-panel">
        <div className="portfolio-ai-live-head">
          <span className="portfolio-ai-live-badge">Live Read</span>
          <span className="portfolio-ai-live-topic">
            {activeItem?.title || "Portfolio Scan"}
          </span>
        </div>

        <p className="portfolio-ai-live-message">{firePulseMessage}</p>
      </div>

      <div
        className="portfolio-ai-grid"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {items.map((item, i) => {
          const isActive = i === activeIndex;

          return (
            <button
              key={item.key}
              type="button"
              className={`portfolio-ai-insight-card interactive-insight-card ${
                isActive ? "active" : ""
              } ${item.tone}`}
              onClick={() => setActiveIndex(i)}
            >
              <div className="portfolio-ai-insight-icon">{isActive ? "◉" : "⚡"}</div>

              <div className="portfolio-ai-insight-copy">
                <span className="portfolio-ai-insight-title">{item.title}</span>
                <p>{item.line}</p>
              </div>

              {isActive && <span className="portfolio-ai-active-dot" />}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default PortfolioAISummary;