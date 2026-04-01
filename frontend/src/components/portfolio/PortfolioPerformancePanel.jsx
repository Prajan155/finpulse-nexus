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

function getTone(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "neutral";
  if (num > 0) return "positive";
  if (num < 0) return "negative";
  return "neutral";
}

function PortfolioPerformancePanel({ overview }) {
  const data = overview || {};

  const invested = Number(data.total_invested ?? 0);
  const value = Number(data.total_value ?? 0);
  const pnl = Number(data.total_gain_loss ?? value - invested);

  const returnPercent =
    data.total_return_percent !== undefined &&
    data.total_return_percent !== null
      ? Number(data.total_return_percent)
      : invested > 0
      ? (pnl / invested) * 100
      : 0;

  const tone = getTone(pnl);
  const absoluteDelta = value - invested;

  return (
    <section className="section-card portfolio-hero-card">
      <div className="portfolio-performance-header premium-metrics-header">
        <div>
          <p className="section-kicker firepulse-kicker">Portfolio Overview</p>
          <h2 className="firepulse-title">Portfolio Metrics</h2>
          <p className="chart-subtitle">
            Total capital deployed, current value, profit and return snapshot
          </p>
        </div>
      </div>

      <div className="portfolio-hero-grid">
        <div className="hero-block">
          <span>Total Invested</span>
          <h1>{formatCurrency(invested)}</h1>
        </div>

        <div className="hero-block">
          <span>Current Value</span>
          <h1>{formatCurrency(value)}</h1>
        </div>

        <div className={`hero-block highlight ${tone}`}>
          <span>Total Gain / Loss</span>
          <h1>
            {pnl > 0 ? "+" : ""}
            {formatCurrency(pnl)}
          </h1>
        </div>

        <div className={`hero-block highlight ${tone}`}>
          <span>Return</span>
          <h1>
            {returnPercent > 0 ? "+" : ""}
            {formatPercent(returnPercent)}
          </h1>
        </div>
      </div>

      <div className={`portfolio-hero-insight ${tone}`}>
        {pnl > 0
          ? "🔥 Your portfolio is compounding efficiently with positive net momentum."
          : pnl < 0
          ? "⚠️ Portfolio is under pressure — trimming weak positions or rebalancing may help."
          : "Portfolio is currently flat relative to deployed capital."}
      </div>

      <div className="performance-top-metrics enhanced performance-top-metrics-v2" style={{ marginTop: "1rem" }}>
        <div className="performance-metric-card">
          <span>Capital Delta</span>
          <strong className={getTone(absoluteDelta)}>
            {absoluteDelta > 0 ? "+" : ""}
            {formatCurrency(absoluteDelta)}
          </strong>
        </div>

        <div className="performance-metric-card">
          <span>Status</span>
          <strong className={tone}>
            {tone === "positive"
              ? "In Profit"
              : tone === "negative"
              ? "In Drawdown"
              : "At Break-even"}
          </strong>
        </div>

        <div className="performance-metric-card">
          <span>FirePulse Read</span>
          <strong>
            {returnPercent >= 12
              ? "Strong Trend"
              : returnPercent > 0
              ? "Constructive"
              : returnPercent < -8
              ? "Needs Review"
              : "Stable"}
          </strong>
        </div>
      </div>
    </section>
  );
}

export default PortfolioPerformancePanel;