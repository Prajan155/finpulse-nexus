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
    <section className="section-card portfolio-table-card premium-holdings-card">
      <div className="portfolio-section-header premium-holdings-header">
        <div>
          <p className="section-kicker">Position Monitor</p>
          <h3>Holdings Overview</h3>
          <p className="chart-subtitle">Live performance of each holding</p>
        </div>

        <div className="portfolio-holdings-header-stat">
          <span className="portfolio-holdings-header-stat-value">
            {holdings.length}
          </span>
          <span className="portfolio-holdings-header-stat-label">
            {holdings.length === 1 ? "Holding" : "Holdings"}
          </span>
        </div>
      </div>

      <div className="portfolio-table-wrap premium-table-wrap">
        <table className="portfolio-table premium-portfolio-table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Shares</th>
              <th>Avg Price</th>
              <th>Current Price</th>
              <th>Invested</th>
              <th>Current Value</th>
              <th>P/L</th>
              <th>Return</th>
              <th>Weight</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {holdings.map((item, index) => {
              const action = getHoldingAction(item);

              return (
                <tr key={`${item.symbol}-${index}`}>
                  <td className="portfolio-symbol premium-portfolio-symbol-cell">
                    <div className="portfolio-symbol-stack">
                      <span className="portfolio-symbol-primary">{item.symbol}</span>
                      <span className="portfolio-symbol-sub">Tracked position</span>
                    </div>
                  </td>

                  <td>{item.shares}</td>

                  <td>{formatCurrency(item.avg_buy_price)}</td>

                  <td className="highlight-price premium-highlight-price">
                    {formatCurrency(item.current_price)}
                  </td>

                  <td>{formatCurrency(item.invested_value)}</td>

                  <td>{formatCurrency(item.current_value)}</td>

                  <td>
                    <span className={getPillClass(item.gain_loss)}>
                      {Number(item.gain_loss) > 0 ? "+" : ""}
                      {formatCurrency(item.gain_loss)}
                    </span>
                  </td>

                  <td>
                    <span className={getPillClass(item.return_percent)}>
                      {Number(item.return_percent) > 0 ? "+" : ""}
                      {formatPercent(item.return_percent)}
                    </span>
                  </td>

                  <td className={getClass(item.weight)}>
                    {formatPercent(item.weight)}
                  </td>

                  <td>
                    <div className="portfolio-action-cell">
                      <span
                        className={`portfolio-decision-pill ${action.tone || "neutral"}`}
                      >
                        {action.label}
                      </span>
                      <span className="portfolio-decision-subtext">
                        {action.text}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default PortfolioHoldingsTable;