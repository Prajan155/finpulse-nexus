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

function getValueClass(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "performance-neutral";
  if (num > 0) return "performance-positive";
  if (num < 0) return "performance-negative";
  return "performance-neutral";
}

function PortfolioPerformancePanel({ overview }) {
  const safeOverview = overview || {};

  const totalInvested = Number(safeOverview.total_invested ?? 0);
  const totalValue = Number(safeOverview.total_value ?? 0);
  const totalGainLoss = Number(safeOverview.total_gain_loss ?? 0);

  const returnPercent =
    safeOverview.total_return_percent !== undefined &&
    safeOverview.total_return_percent !== null &&
    safeOverview.total_return_percent !== 0
      ? Number(safeOverview.total_return_percent)
      : totalInvested > 0
      ? (totalGainLoss / totalInvested) * 100
      : 0;

  return (
    <section className="section-card portfolio-metrics-card premium-metrics-card premium-portfolio-metrics-card">
      <div className="portfolio-performance-header premium-metrics-header">
        <div>
          <p className="section-kicker">Portfolio Overview</p>
          <h2>Portfolio Metrics</h2>
          <p className="chart-subtitle">
            Overall invested capital, current value, and returns
          </p>
        </div>
      </div>

      <div className="portfolio-metrics-grid">
        <div className="portfolio-metric-card premium-portfolio-metric-card">
          <span className="portfolio-metric-label">Total Invested</span>
          <strong className="portfolio-metric-value">
            {formatCurrency(totalInvested)}
          </strong>
        </div>

        <div className="portfolio-metric-card premium-portfolio-metric-card">
          <span className="portfolio-metric-label">Current Value</span>
          <strong className="portfolio-metric-value">
            {formatCurrency(totalValue)}
          </strong>
        </div>

        <div
          className={`portfolio-metric-card premium-portfolio-metric-card highlight-card ${getValueClass(
            totalGainLoss
          )}`}
        >
          <span className="portfolio-metric-label">Total Gain / Loss</span>
          <strong className="portfolio-metric-value">
            {totalGainLoss > 0 ? "+" : ""}
            {formatCurrency(totalGainLoss)}
          </strong>
        </div>

        <div
          className={`portfolio-metric-card premium-portfolio-metric-card highlight-card ${getValueClass(
            returnPercent
          )}`}
        >
          <span className="portfolio-metric-label">Return</span>
          <strong className="portfolio-metric-value">
            {returnPercent > 0 ? "+" : ""}
            {formatPercent(returnPercent)}
          </strong>
        </div>
      </div>
    </section>
  );
}

export default PortfolioPerformancePanel;