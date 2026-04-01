function getStrongestPair(symbols = [], matrix = []) {
  let best = null;

  for (let i = 0; i < symbols.length; i += 1) {
    for (let j = i + 1; j < symbols.length; j += 1) {
      const value = matrix?.[i]?.[j];
      if (value == null || Number.isNaN(Number(value))) continue;

      if (!best || Math.abs(value) > Math.abs(best.value)) {
        best = {
          left: symbols[i],
          right: symbols[j],
          value: Number(value),
        };
      }
    }
  }

  return best;
}

function getWeakestPair(symbols = [], matrix = []) {
  let best = null;

  for (let i = 0; i < symbols.length; i += 1) {
    for (let j = i + 1; j < symbols.length; j += 1) {
      const value = matrix?.[i]?.[j];
      if (value == null || Number.isNaN(Number(value))) continue;

      if (!best || Math.abs(value) < Math.abs(best.value)) {
        best = {
          left: symbols[i],
          right: symbols[j],
          value: Number(value),
        };
      }
    }
  }

  return best;
}

function getAverageCorrelation(symbols = [], matrix = []) {
  const values = [];

  for (let i = 0; i < symbols.length; i += 1) {
    for (let j = i + 1; j < symbols.length; j += 1) {
      const value = matrix?.[i]?.[j];
      if (value == null || Number.isNaN(Number(value))) continue;
      values.push(Number(value));
    }
  }

  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function getDiversificationLabel(avgCorrelation) {
  const absCorr = Math.abs(avgCorrelation);

  if (absCorr >= 0.8) {
    return {
      label: "Poor diversification",
      tone: "negative",
      text: "These stocks are highly correlated. Portfolio risk is concentrated and diversification is weak.",
    };
  }

  if (absCorr >= 0.6) {
    return {
      label: "Weak diversification",
      tone: "cautious",
      text: "These stocks move together quite often, limiting diversification benefits.",
    };
  }

  if (absCorr >= 0.4) {
    return {
      label: "Moderate diversification",
      tone: "neutral",
      text: "Some diversification exists, but correlation is still significant.",
    };
  }

  if (absCorr >= 0.2) {
    return {
      label: "Good diversification",
      tone: "positive",
      text: "These stocks show reasonable independence, supporting diversification.",
    };
  }

  return {
    label: "Excellent diversification",
    tone: "positive",
    text: "Very low correlation detected. Strong diversification benefit in this basket.",
  };
}

function formatCorr(value) {
  if (value == null || Number.isNaN(value)) return "N/A";
  return value.toFixed(2);
}

function CompareCorrelationInsight({
  symbols = [],
  matrix = [],
  windowDays = 0,
}) {
  if (!symbols.length || !matrix.length) return null;

  const strongestPair = getStrongestPair(symbols, matrix);
  const weakestPair = getWeakestPair(symbols, matrix);
  const avgCorrelation = getAverageCorrelation(symbols, matrix);
  const diversification = getDiversificationLabel(avgCorrelation);

  return (
    <section className="section-card compare-correlation-card premium-compare-correlation-card">
      <div className="compare-correlation-header">
        <div>
          <div className="section-kicker">Correlation Insight</div>
          <h3>Correlation Intelligence Engine</h3>
          <p>
            Correlation helps you understand overlap in price movement across the
            selected basket.
          </p>
        </div>

        <div className={`compare-correlation-badge ${diversification.tone}`}>
          {diversification.label}
        </div>
      </div>

      <div className="compare-correlation-verdict">
        <h4>⚡ Correlation Verdict</h4>
        <p>{diversification.text}</p>
      </div>

      <div className="compare-correlation-grid">
        <div className="compare-correlation-metric-card">
          <div className="compare-correlation-label">Average correlation</div>
          <div className="compare-correlation-value">
            {formatCorr(avgCorrelation)}
          </div>
          <p>{diversification.text}</p>
        </div>

        <div className="compare-correlation-metric-card">
          <div className="compare-correlation-label">Most aligned pair</div>
          <div className="compare-correlation-pair">
            {strongestPair?.left} <span>↔</span> {strongestPair?.right}
          </div>
          <div className="compare-correlation-value">
            {formatCorr(strongestPair?.value)}
          </div>
        </div>

        <div className="compare-correlation-metric-card">
          <div className="compare-correlation-label">Best diversifier</div>
          <div className="compare-correlation-pair">
            {weakestPair?.left} <span>↔</span> {weakestPair?.right}
          </div>
          <div className="compare-correlation-value">
            {formatCorr(weakestPair?.value)}
          </div>
        </div>

        <div className="compare-correlation-metric-card">
          <div className="compare-correlation-label">Window</div>
          <div className="compare-correlation-value">
            {windowDays || "—"} days
          </div>
          <p>Based on the selected comparison range.</p>
        </div>

        <div className="firepulse-mini-insight">
          <strong>🔥 FirePulse Insight:</strong>{diversification.text}
        </div>
      </div>
    </section>
  );
}

export default CompareCorrelationInsight;