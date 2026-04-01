import React from "react";

function formatCurrency(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "₹0.00";
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatPercent(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0.00%";
  return `${num.toFixed(2)}%`;
}

function formatNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0";
  return num.toLocaleString("en-IN");
}

function getClass(value) {
  const num = Number(value);
  if (num > 0) return "positive";
  if (num < 0) return "negative";
  return "neutral";
}

function getPillClass(value) {
  const num = Number(value);
  if (num > 0) return "portfolio-pill positive-pill";
  if (num < 0) return "portfolio-pill negative-pill";
  return "portfolio-pill neutral-pill";
}

function getWeightTone(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "neutral";
  if (num >= 25) return "high";
  if (num >= 12) return "medium";
  return "low";
}

function getDefaultHoldingAction(item) {
  const weight = Number(item?.weight) || 0;
  const returnPercent = Number(item?.return_percent) || 0;

  if (weight >= 25) {
    return {
      label: "Trim",
      tone: "danger",
      text: "Concentration is getting high.",
    };
  }

  if (returnPercent >= 10 && weight >= 16) {
    return {
      label: "Lock Gains",
      tone: "warning",
      text: "Strong gains with a meaningful portfolio weight.",
    };
  }

  if (returnPercent >= 5) {
    return {
      label: "Accumulate",
      tone: "positive",
      text: "Constructive strength without extreme concentration.",
    };
  }

  return {
    label: "Hold",
    tone: "neutral",
    text: "Balanced position for now.",
  };
}

function PortfolioHoldingsTable({
  holdings = [],
  getHoldingAction = getDefaultHoldingAction,
}) {
  if (!holdings || holdings.length === 0) return null;

  return (
    <section className="section-card premium-holdings-hub-card">
      <div className="portfolio-section-header premium-holdings-header-v3">
        <div>
          <p className="section-kicker firepulse-kicker">Position Monitor</p>
          <h3 className="firepulse-title">Holdings Overview</h3>
          <p className="chart-subtitle">
            Live portfolio positions, returns, weight, and action signals
          </p>
        </div>

        <div className="portfolio-holdings-header-stat premium-holdings-stat-v3">
          <span className="portfolio-holdings-header-stat-value">
            {holdings.length}
          </span>
          <span className="portfolio-holdings-header-stat-label">
            {holdings.length === 1 ? "Holding" : "Holdings"}
          </span>
        </div>
      </div>

      <div className="holdings-top-banner-v2">
        <span className="holdings-banner-chip">🔥 FirePulse Live</span>
        <span className="holdings-banner-text">
          Strong positions deserve room to run. Oversized positions deserve discipline.
        </span>
      </div>

      <div className="portfolio-holdings-card-grid">
        {holdings.map((item, index) => {
          const action = getHoldingAction(item);
          const weightTone = getWeightTone(item.weight);
          const gainLossClass = getClass(item.gain_loss);
          const returnClass = getClass(item.return_percent);

          return (
            <article
              key={`${item.symbol}-${index}`}
              className={`portfolio-holding-card-v3 ${gainLossClass}`}
            >
              <div className="holding-card-top">
                <div className="holding-symbol-wrap">
                  <div className="holding-symbol-icon">🔥</div>
                  <div className="holding-symbol-stack">
                    <h4>{item.symbol}</h4>
                    <p>Tracked position</p>
                  </div>
                </div>

                <div className={`portfolio-decision-pill ${action.tone || "neutral"}`}>
                  {action.label}
                </div>
              </div>

              <div className="holding-main-metrics">
                <div className="holding-price-block">
                  <span>Current Price</span>
                  <strong>{formatCurrency(item.current_price)}</strong>
                </div>

                <div className="holding-price-block">
                  <span>Current Value</span>
                  <strong>{formatCurrency(item.current_value)}</strong>
                </div>
              </div>

              <div className="holding-mini-grid">
                <div className="holding-mini-stat">
                  <span>Shares</span>
                  <strong>{formatNumber(item.shares)}</strong>
                </div>

                <div className="holding-mini-stat">
                  <span>Avg Price</span>
                  <strong>{formatCurrency(item.avg_buy_price)}</strong>
                </div>

                <div className="holding-mini-stat">
                  <span>Invested</span>
                  <strong>{formatCurrency(item.invested_value)}</strong>
                </div>

                <div className="holding-mini-stat">
                  <span>Weight</span>
                  <strong
                    className={`portfolio-weight-pill ${weightTone} ${getClass(
                      item.weight
                    )}`}
                  >
                    {formatPercent(item.weight)}
                  </strong>
                </div>
              </div>

              <div className="holding-performance-strip">
                <div className="holding-performance-box">
                  <span>P/L</span>
                  <strong className={getPillClass(item.gain_loss)}>
                    {Number(item.gain_loss) > 0 ? "+" : ""}
                    {formatCurrency(item.gain_loss)}
                  </strong>
                </div>

                <div className="holding-performance-box">
                  <span>Return</span>
                  <strong className={getPillClass(item.return_percent)}>
                    {Number(item.return_percent) > 0 ? "+" : ""}
                    {formatPercent(item.return_percent)}
                  </strong>
                </div>
              </div>

              <div className="holding-action-note">
                <span className="holding-action-note-label">FirePulse Note</span>
                <p>{action.text}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default PortfolioHoldingsTable;