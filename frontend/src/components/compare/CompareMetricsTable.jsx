function formatMetricValue(metric, value) {
  const num = Number(value);

  if (value == null || !Number.isFinite(num)) return "N/A";

  const percentMetrics = [
    "dividend_yield",
    "roe",
    "revenue_growth",
    "profit_margin",
    "change_percent",
  ];

  if (percentMetrics.includes(metric)) {
    return `${num.toFixed(2)}%`;
  }

  if (metric === "market_cap") {
    return num.toLocaleString();
  }

  return num.toFixed(2);
}

const METRICS = [
  { key: "pe_ratio", label: "P/E Ratio", hint: "Lower is better" },
  { key: "pb_ratio", label: "P/B Ratio", hint: "Lower is better" },
  { key: "dividend_yield", label: "Dividend Yield", hint: "Higher is better" },
  { key: "roe", label: "ROE", hint: "Higher is better" },
  { key: "debt_to_equity", label: "Debt/Equity", hint: "Lower is safer" },
  { key: "profit_margin", label: "Profit Margin", hint: "Higher is better" },
];

function CompareMetricsTable({ companies = [], metricWinners = {} }) {
  return (
    <section className="section-card compare-metrics-table-card premium-metrics-card compact-metrics-card">
      <div className="section-header-row compact-metrics-header">
        <div>
          <div className="section-kicker">Deep Comparison</div>
          <h3>Financial Metrics Matrix</h3>
          <p>Evaluate valuation, profitability, and risk across all selected stocks.</p>
        </div>
      </div>

      <div className="compare-metrics-table-wrap">
        <table className="compare-metrics-table premium-metrics-table compact-metrics-table">
          <thead>
            <tr>
              <th className="metric-main-header">Metric</th>
              {companies.map((company) => (
                <th key={company.symbol}>
                  <div className="table-symbol-header">
                    <span>{company.symbol}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {METRICS.map((metric) => (
              <tr key={metric.key}>
                <td className="metric-label-cell">
                  <div className="metric-label-block">
                    <span className="metric-label">{metric.label}</span>
                    <span className="metric-hint">{metric.hint}</span>
                  </div>
                </td>

                {companies.map((company) => {
                  const isWinner = metricWinners?.[metric.key] === company.symbol;

                  return (
                    <td
                      key={`${metric.key}-${company.symbol}`}
                      className={`metric-value-cell ${isWinner ? "winner-cell glow-winner" : ""}`}
                    >
                      <div className="metric-value-content compact-value-content">
                        <span>{formatMetricValue(metric.key, company[metric.key])}</span>
                        {isWinner ? <span className="metric-crown">👑 Best</span> : null}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default CompareMetricsTable;