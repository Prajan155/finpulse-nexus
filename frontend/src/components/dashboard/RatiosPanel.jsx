import useStockRatios from "../../hooks/useStockRatios";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";

function formatRatio(value) {
  if (value === null || value === undefined) return "N/A";

  const num = Number(value);
  if (Number.isNaN(num)) return value;

  return num.toFixed(2);
}

function getMetricTone(label, numericValue) {
  const value = Number(numericValue);
  if (Number.isNaN(value)) return "neutral";

  switch (label) {
    case "P/E (TTM)":
      if (value < 18) return "positive";
      if (value > 30) return "negative";
      return "neutral";

    case "P/B":
      if (value < 3) return "positive";
      if (value > 5) return "negative";
      return "neutral";

    case "P/S":
      if (value < 4) return "positive";
      if (value > 8) return "negative";
      return "neutral";

    case "Dividend Yield":
      if (value >= 2) return "positive";
      if (value < 0.5) return "neutral";
      return "positive";

    case "Profit Margin":
    case "Operating Margin":
      if (value >= 15) return "positive";
      if (value < 8) return "negative";
      return "neutral";

    case "ROE":
      if (value >= 15) return "positive";
      if (value < 8) return "negative";
      return "neutral";

    case "ROA":
      if (value >= 8) return "positive";
      if (value < 4) return "negative";
      return "neutral";

    case "Beta":
      if (value > 1.3) return "negative";
      if (value < 1) return "positive";
      return "neutral";

    case "Debt / Equity":
      if (value < 1) return "positive";
      if (value > 2) return "negative";
      return "neutral";

    case "Current Ratio":
      if (value >= 1) return "positive";
      if (value < 1) return "negative";
      return "neutral";

    case "Quick Ratio":
      if (value >= 1) return "positive";
      if (value < 0.8) return "negative";
      return "neutral";

    default:
      return "neutral";
  }
}

function getMetricProgress(label, numericValue) {
  const value = Number(numericValue);
  if (Number.isNaN(value)) return 0;

  const clamp = (v) => Math.max(8, Math.min(100, v));

  switch (label) {
    case "P/E (TTM)":
      return clamp((value / 40) * 100);
    case "P/B":
      return clamp((value / 8) * 100);
    case "P/S":
      return clamp((value / 10) * 100);
    case "Dividend Yield":
      return clamp((value / 6) * 100);
    case "Profit Margin":
    case "Operating Margin":
      return clamp((value / 30) * 100);
    case "ROE":
      return clamp((value / 25) * 100);
    case "ROA":
      return clamp((value / 15) * 100);
    case "Beta":
      return clamp((value / 2) * 100);
    case "Debt / Equity":
      return clamp((value / 4) * 100);
    case "Current Ratio":
    case "Quick Ratio":
      return clamp((value / 3) * 100);
    default:
      return clamp(value);
  }
}

function RatioCard({ label, value, highlight = false }) {
  const tone = getMetricTone(label, value);
  const progress = getMetricProgress(label, value);

  return (
    <div
      className={`ratio-card premium-ratio-card metric-animate ${highlight ? "highlight" : ""} ${tone}`}
    >
      <div className="ratio-card-top">
        <span className="ratio-label">{label}</span>
        <span className={`ratio-tone-dot ${tone}`} />
      </div>

      <span className="ratio-value">{value}</span>

      <div className="ratio-progress-track">
        <span
          className={`ratio-progress-fill ${tone}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

function RatioGroup({ title, subtitle, insight, tone = "neutral", children }) {
  return (
    <div className={`ratio-group premium-ratio-group ${tone}`}>
      <div className="ratio-group-header">
        <div>
          <h3>{title}</h3>
          <span>{subtitle}</span>
        </div>
      </div>

      <div className="ratio-group-grid">{children}</div>

      <div className={`ratio-group-insight ${tone}`}>
        <span className="ratio-group-insight-label">FirePulse Interpretation</span>
        <p>{insight}</p>
      </div>
    </div>
  );
}

function getValuationInsight(data) {
  const pe = Number(data.pe_ttm);
  const pb = Number(data.pb);
  const ps = Number(data.ps_ttm);
  const dividend = Number(data.dividend_yield);

  if ([pe, pb, ps].every((x) => !Number.isNaN(x))) {
    if (pe > 30 || pb > 5 || ps > 8) {
      return {
        tone: "negative",
        text: "Valuation appears relatively rich, which suggests strong growth expectations may already be priced in.",
      };
    }

    if (pe < 18 && pb < 3 && ps < 4) {
      return {
        tone: "positive",
        text: "Valuation looks balanced, with pricing multiples staying in a comparatively reasonable range.",
      };
    }
  }

  if (!Number.isNaN(dividend) && dividend > 2) {
    return {
      tone: "positive",
      text: "Valuation remains fairly balanced, and the dividend profile adds support for income-focused positioning.",
    };
  }

  return {
    tone: "neutral",
    text: "Valuation signals are mixed, indicating the stock is neither clearly cheap nor clearly overstretched.",
  };
}

function getProfitabilityInsight(data) {
  const profitMargin = Number(data.profit_margin);
  const operatingMargin = Number(data.operating_margin);
  const roe = Number(data.roe);
  const roa = Number(data.roa);

  if (
    !Number.isNaN(profitMargin) &&
    !Number.isNaN(operatingMargin) &&
    !Number.isNaN(roe) &&
    !Number.isNaN(roa)
  ) {
    if (profitMargin > 15 && operatingMargin > 15 && roe > 15) {
      return {
        tone: "positive",
        text: "Profitability is strong, with healthy margins and efficient return generation reinforcing business quality.",
      };
    }

    if (profitMargin < 8 || operatingMargin < 8 || roe < 8) {
      return {
        tone: "negative",
        text: "Profitability appears soft, suggesting margins or capital efficiency may be under pressure.",
      };
    }
  }

  return {
    tone: "neutral",
    text: "Profitability remains moderate, showing stable operating performance without standout earnings strength.",
  };
}

function getRiskInsight(data) {
  const beta = Number(data.beta);
  const debtToEquity = Number(data.debt_to_equity);
  const currentRatio = Number(data.current_ratio);
  const quickRatio = Number(data.quick_ratio);

  if (
    !Number.isNaN(beta) &&
    !Number.isNaN(debtToEquity) &&
    !Number.isNaN(currentRatio) &&
    !Number.isNaN(quickRatio)
  ) {
    if (debtToEquity > 2 || currentRatio < 1 || quickRatio < 0.8) {
      return {
        tone: "negative",
        text: "Risk indicators suggest tighter liquidity or elevated leverage, which can reduce flexibility during weaker market phases.",
      };
    }

    if (debtToEquity < 1 && currentRatio >= 1 && quickRatio >= 1) {
      return {
        tone: "positive",
        text: "Balance-sheet risk looks controlled, with healthy liquidity and manageable leverage supporting stability.",
      };
    }

    if (!Number.isNaN(beta) && beta > 1.3) {
      return {
        tone: "negative",
        text: "Market sensitivity appears elevated, so the stock may experience sharper moves than the broader market.",
      };
    }
  }

  return {
    tone: "neutral",
    text: "Risk and liquidity metrics look broadly manageable, though the balance sheet does not appear exceptionally defensive.",
  };
}

function RatiosPanel({ selectedSymbol }) {
  const { data, loading, error } = useStockRatios(selectedSymbol);

  const valuationInsight = data ? getValuationInsight(data) : null;
  const profitabilityInsight = data ? getProfitabilityInsight(data) : null;
  const riskInsight = data ? getRiskInsight(data) : null;

  return (
    <section className="section-card ratios-panel premium-ratios-panel premium-ratios-panel-v2 ultra-ratios-panel">
      <div className="ratios-header premium-ratios-header-v2">
        <div className="chart-header-left">
          <span className="section-kicker">Fundamental Matrix</span>
          <h2 className="chart-title">Financial Ratios</h2>
          <p className="chart-subtitle-large">
            Valuation, profitability, and balance-sheet strength
          </p>
        </div>
      </div>

      {loading && <LoadingSpinner text="Analyzing financial ratios..." />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && data && (
        <div className="ratios-groups premium-ratios-groups">
          <RatioGroup
            title="Valuation"
            subtitle="How the market prices the company"
            insight={valuationInsight.text}
            tone={valuationInsight.tone}
          >
            <RatioCard label="P/E (TTM)" value={formatRatio(data.pe_ttm)} highlight />
            <RatioCard label="P/B" value={formatRatio(data.pb)} />
            <RatioCard label="P/S" value={formatRatio(data.ps_ttm)} />
            <RatioCard label="Dividend Yield" value={formatRatio(data.dividend_yield)} />
          </RatioGroup>

          <RatioGroup
            title="Profitability"
            subtitle="Operational efficiency and returns"
            insight={profitabilityInsight.text}
            tone={profitabilityInsight.tone}
          >
            <RatioCard label="Profit Margin" value={formatRatio(data.profit_margin)} />
            <RatioCard label="Operating Margin" value={formatRatio(data.operating_margin)} />
            <RatioCard label="ROE" value={formatRatio(data.roe)} highlight />
            <RatioCard label="ROA" value={formatRatio(data.roa)} />
          </RatioGroup>

          <RatioGroup
            title="Risk & Liquidity"
            subtitle="Financial resilience and leverage"
            insight={riskInsight.text}
            tone={riskInsight.tone}
          >
            <RatioCard label="Beta" value={formatRatio(data.beta)} />
            <RatioCard label="Debt / Equity" value={formatRatio(data.debt_to_equity)} highlight />
            <RatioCard label="Current Ratio" value={formatRatio(data.current_ratio)} />
            <RatioCard label="Quick Ratio" value={formatRatio(data.quick_ratio)} />
          </RatioGroup>
        </div>
      )}
    </section>
  );
}

export default RatiosPanel;