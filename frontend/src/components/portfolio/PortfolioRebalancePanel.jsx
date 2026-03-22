function formatPercent(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "N/A";
  return `${(num * 100).toFixed(2)}%`;
}

function formatCurrency(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "N/A";
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getActionClass(action) {
  const value = String(action || "").toUpperCase();

  if (value === "BUY" || value === "ADD") return "rebalance-action-positive";
  if (value === "SELL" || value === "TRIM") return "rebalance-action-negative";
  return "rebalance-action-neutral";
}

function getShiftLabel(currentWeight, targetWeight) {
  const diff = Number(targetWeight) - Number(currentWeight);
  if (Number.isNaN(diff)) return "—";
  if (diff > 0.001) return `↑ ${Math.abs(diff * 100).toFixed(2)}%`;
  if (diff < -0.001) return `↓ ${Math.abs(diff * 100).toFixed(2)}%`;
  return "No change";
}

function getRebalanceAmount(currentWeight, targetWeight, portfolioValue) {
  const current = Number(currentWeight);
  const target = Number(targetWeight);
  const total = Number(portfolioValue);

  if ([current, target, total].some(Number.isNaN)) return null;

  return (target - current) * total;
}

function getShiftTone(currentWeight, targetWeight) {
  const diff = Number(targetWeight) - Number(currentWeight);
  if (Number.isNaN(diff)) return "rebalance-shift-neutral";
  if (diff > 0.001) return "rebalance-shift-positive";
  if (diff < -0.001) return "rebalance-shift-negative";
  return "rebalance-shift-neutral";
}

function PortfolioRebalancePanel({ recommendations, portfolioValue = 0 }) {
  if (!Array.isArray(recommendations) || recommendations.length === 0) {
    return null;
  }

  return (
    <section className="section-card portfolio-rebalance-card premium-rebalance-card">
      <div className="portfolio-risk-header premium-rebalance-header">
        <div>
          <p className="section-kicker">Rebalancing Engine</p>
          <h2>Target vs Current Allocation</h2>
          <p className="chart-subtitle">
            Suggested portfolio rebalancing based on score, confidence, and diversification
          </p>
        </div>
      </div>

      <div className="portfolio-rebalance-list premium-rebalance-list">
        {recommendations.map((item, index) => {
          const current = Number(item.current_weight) || 0;
          const target = Number(item.target_weight) || 0;
          const rebalanceAmount = getRebalanceAmount(current, target, portfolioValue);
          const shiftLabel = getShiftLabel(current, target);

          return (
            <div
              key={`${item.symbol}-${index}`}
              className="portfolio-rebalance-item premium-rebalance-item"
            >
              <div className="portfolio-rebalance-top premium-rebalance-top">
                <div className="portfolio-rebalance-symbol-group">
                  <div className="portfolio-rebalance-symbol-stack">
                    <span className="portfolio-rebalance-symbol">{item.symbol}</span>
                    <span
                      className={`portfolio-rebalance-action premium-rebalance-action ${getActionClass(
                        item.action
                      )}`}
                    >
                      {item.action}
                    </span>
                  </div>
                </div>

                <div
                  className={`portfolio-rebalance-shift premium-rebalance-shift ${getShiftTone(
                    current,
                    target
                  )}`}
                >
                  {shiftLabel}
                </div>
              </div>

              <div className="portfolio-rebalance-values premium-rebalance-values">
                <div className="portfolio-rebalance-value-card">
                  <span className="portfolio-rebalance-value-label">Current</span>
                  <strong>{formatPercent(current)}</strong>
                </div>

                <div className="portfolio-rebalance-value-card">
                  <span className="portfolio-rebalance-value-label">Target</span>
                  <strong>{formatPercent(target)}</strong>
                </div>

                <div className="portfolio-rebalance-value-card portfolio-rebalance-value-card-highlight">
                  <span className="portfolio-rebalance-value-label">Suggested Amount</span>
                  <strong>
                    {rebalanceAmount === null
                      ? "N/A"
                      : formatCurrency(Math.abs(rebalanceAmount))}
                  </strong>
                  <span className="portfolio-rebalance-amount-tag">
                    {rebalanceAmount > 0
                      ? "Buy"
                      : rebalanceAmount < 0
                      ? "Sell"
                      : "Hold"}
                  </span>
                </div>
              </div>

              <div className="portfolio-rebalance-bars premium-rebalance-bars">
                <div className="portfolio-rebalance-bar-group">
                  <div className="portfolio-rebalance-bar-head">
                    <span className="portfolio-rebalance-bar-label">Current</span>
                    <span className="portfolio-rebalance-bar-value">
                      {formatPercent(current)}
                    </span>
                  </div>
                  <div className="portfolio-rebalance-bar-track">
                    <div
                      className="portfolio-rebalance-bar portfolio-rebalance-bar-current"
                      style={{ width: `${Math.max(0, Math.min(current * 100, 100))}%` }}
                    />
                  </div>
                </div>

                <div className="portfolio-rebalance-bar-group">
                  <div className="portfolio-rebalance-bar-head">
                    <span className="portfolio-rebalance-bar-label">Target</span>
                    <span className="portfolio-rebalance-bar-value">
                      {formatPercent(target)}
                    </span>
                  </div>
                  <div className="portfolio-rebalance-bar-track">
                    <div
                      className="portfolio-rebalance-bar portfolio-rebalance-bar-target"
                      style={{ width: `${Math.max(0, Math.min(target * 100, 100))}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="portfolio-rebalance-reason-wrap">
                <span className="portfolio-rebalance-reason-kicker">Why this move</span>
                <p className="portfolio-rebalance-reason">{item.reason}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default PortfolioRebalancePanel;