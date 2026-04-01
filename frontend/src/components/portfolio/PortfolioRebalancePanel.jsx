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
  if (value === "BUY" || value === "ADD") return "positive";
  if (value === "SELL" || value === "TRIM") return "negative";
  return "neutral";
}

function getShiftLabel(currentWeight, targetWeight) {
  const diff = Number(targetWeight) - Number(currentWeight);
  if (Number.isNaN(diff)) return "—";
  if (diff > 0.001) return `↑ ${(diff * 100).toFixed(2)}%`;
  if (diff < -0.001) return `↓ ${(Math.abs(diff) * 100).toFixed(2)}%`;
  return "No change";
}

function getRebalanceAmount(currentWeight, targetWeight, portfolioValue) {
  const current = Number(currentWeight);
  const target = Number(targetWeight);
  const total = Number(portfolioValue);
  if ([current, target, total].some(Number.isNaN)) return null;
  return (target - current) * total;
}

function PortfolioRebalancePanel({ recommendations, portfolioValue = 0 }) {
  if (!Array.isArray(recommendations) || recommendations.length === 0) {
    return null;
  }

  return (
    <section className="section-card premium-rebalance-command-card">
      <div className="premium-rebalance-header-v3">
        <div>
          <p className="section-kicker firepulse-kicker">Rebalancing Engine</p>
          <h2 className="firepulse-title">Target vs Current Allocation</h2>
          <p className="chart-subtitle">
            Actionable buy, trim, and hold suggestions based on score,
            confidence, and diversification pressure
          </p>
        </div>
      </div>

      <div className="premium-rebalance-banner">
        <span className="premium-rebalance-banner-chip">⚡ FirePulse Pro</span>
        <span className="premium-rebalance-banner-text">
          Rebalancing is strongest when it reduces concentration without killing momentum.
        </span>
      </div>

      <div className="premium-rebalance-grid-v3">
        {recommendations.map((item, index) => {
          const current = Number(item.current_weight) || 0;
          const target = Number(item.target_weight) || 0;
          const amount = getRebalanceAmount(current, target, portfolioValue);
          const shift = getShiftLabel(current, target);
          const tone = getActionClass(item.action);

          return (
            <div key={index} className={`premium-rebalance-card-v3 ${tone}`}>
              <div className="premium-rebalance-top-v3">
                <div className="rebalance-symbol-stack">
                  <span className="rebalance-symbol-icon">🔥</span>
                  <div>
                    <span className="rebalance-symbol">{item.symbol}</span>
                    <span className={`rebalance-action ${tone}`}>
                      {item.action}
                    </span>
                  </div>
                </div>

                <span className={`rebalance-shift ${tone}`}>{shift}</span>
              </div>

              <div className="premium-rebalance-weight-compare">
                <div className="rebalance-weight-box">
                  <span>Current</span>
                  <strong>{formatPercent(current)}</strong>
                </div>

                <div className="rebalance-weight-arrow">→</div>

                <div className="rebalance-weight-box target">
                  <span>Target</span>
                  <strong>{formatPercent(target)}</strong>
                </div>
              </div>

              <div className="premium-rebalance-bars-v3">
                <div className="premium-rebalance-bar-block">
                  <div className="premium-rebalance-bar-label">
                    <span>Current Weight</span>
                    <strong>{formatPercent(current)}</strong>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar current"
                      style={{ width: `${current * 100}%` }}
                    />
                  </div>
                </div>

                <div className="premium-rebalance-bar-block">
                  <div className="premium-rebalance-bar-label">
                    <span>Target Weight</span>
                    <strong>{formatPercent(target)}</strong>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar target"
                      style={{ width: `${target * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="premium-rebalance-amount-v3">
                <div>
                  <span>Suggested Capital Shift</span>
                  <strong>
                    {amount === null ? "N/A" : formatCurrency(Math.abs(amount))}
                  </strong>
                </div>

                <span className={`amount-tag ${tone}`}>
                  {amount > 0 ? "BUY" : amount < 0 ? "SELL" : "HOLD"}
                </span>
              </div>

              <div className="premium-rebalance-reason-box-v3">
                <span>Why this move</span>
                <p>{item.reason}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default PortfolioRebalancePanel;