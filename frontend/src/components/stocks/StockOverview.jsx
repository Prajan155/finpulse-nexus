import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import { formatCurrency } from "../../utils/currency";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function formatMarketCap(value) {
  const num = Number(value);
  if (Number.isNaN(num) || num <= 0) return "N/A";
  if (num >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  return num.toLocaleString("en-IN");
}

function formatNumber(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "N/A";
  return num.toFixed(2);
}

function formatPercent(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "N/A";
  return `${num.toFixed(2)}%`;
}

function getStrengthLabel(roe) {
  const value = Number(roe);
  if (Number.isNaN(value)) return { text: "undetermined", tone: "neutral" };
  if (value > 15) return { text: "strong", tone: "positive" };
  if (value > 8) return { text: "moderate", tone: "neutral" };
  return { text: "weak", tone: "negative" };
}

function getLeverageLabel(debtToEquity) {
  const value = Number(debtToEquity);
  if (Number.isNaN(value)) return { text: "undetermined", tone: "neutral" };
  if (value < 1) return { text: "low", tone: "positive" };
  if (value < 2) return { text: "manageable", tone: "neutral" };
  return { text: "elevated", tone: "negative" };
}

function getEfficiencyLabel(profitMargin) {
  const value = Number(profitMargin);
  if (Number.isNaN(value)) return { text: "undetermined", tone: "neutral" };
  if (value > 15) return { text: "healthy", tone: "positive" };
  if (value > 8) return { text: "stable", tone: "neutral" };
  return { text: "thin", tone: "negative" };
}

function getSummaryConfidence(roe, debtToEquity, profitMargin) {
  const count = [roe, debtToEquity, profitMargin].filter(
    (value) => !Number.isNaN(Number(value))
  ).length;

  if (count === 3) return "High confidence";
  if (count === 2) return "Moderate confidence";
  return "Limited confidence";
}

function getFirePulseInsight(strength, leverage, efficiency) {
  if (strength.tone === "positive" && leverage.tone === "positive") {
    return {
      tone: "bullish",
      text: "Strong fundamentals with efficient capital usage. The company shows solid financial health and stability.",
    };
  }

  if (strength.tone === "positive" && leverage.tone !== "negative") {
    return {
      tone: "positive",
      text: "Healthy profitability supported by manageable leverage. Overall structure looks stable with moderate upside potential.",
    };
  }

  if (efficiency.tone === "negative") {
    return {
      tone: "cautious",
      text: "Operational efficiency is under pressure. Margins may face challenges if cost structures are not optimized.",
    };
  }

  return {
    tone: "neutral",
    text: "Fundamentals are mixed. Some strengths exist, but no strong directional conviction at this stage.",
  };
}

function OverviewMetric({ label, value, highlight = false, wide = false }) {
  return (
    <div
      className={`overview-metric-card premium-overview-metric-card ${
        highlight ? "highlight" : ""
      } ${wide ? "wide" : ""}`}
    >
      <span className="overview-metric-label">{label}</span>
      <strong className="overview-metric-value">{value}</strong>
    </div>
  );
}

function StockOverview({ symbol }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showDetailedSummary, setShowDetailedSummary] = useState(false);

  useEffect(() => {
    if (!symbol) {
      setData(null);
      setError("");
      return;
    }

    let isMounted = true;
    const controller = new AbortController();

    const fetchOverview = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${BASE_URL}/api/stocks/${encodeURIComponent(symbol)}/overview`,
          { signal: controller.signal }
        );

        if (isMounted) {
          setData(response.data);
        }
      } catch (err) {
        if (axios.isCancel?.(err) || err?.name === "CanceledError") return;
        if (isMounted) {
          setError("Failed to load stock overview.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchOverview();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [symbol]);

  const derived = useMemo(() => {
    if (!data) return null;

    const quote = data.quote || {};
    const ratios = data.ratios || {};

    const companyName = quote.name || data.symbol || symbol;
    const displaySymbol = data.symbol || symbol;

    const strength = getStrengthLabel(ratios.roe);
    const leverage = getLeverageLabel(ratios.debt_to_equity);
    const efficiency = getEfficiencyLabel(ratios.profit_margin);
    const summaryConfidence = getSummaryConfidence(
      ratios.roe,
      ratios.debt_to_equity,
      ratios.profit_margin
    );
    const firePulse = getFirePulseInsight(strength, leverage, efficiency);

    return {
      quote,
      ratios,
      companyName,
      displaySymbol,
      strength,
      leverage,
      efficiency,
      summaryConfidence,
      firePulse,
    };
  }, [data, symbol]);

  if (loading) {
    return <LoadingSpinner text="Loading stock overview..." />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (!data || !derived) {
    return null;
  }

  const {
    quote,
    ratios,
    companyName,
    displaySymbol,
    strength,
    leverage,
    efficiency,
    summaryConfidence,
    firePulse,
  } = derived;

  return (
    <section className="section-card stock-overview-card premium-overview-card premium-overview-card-v2">
      <div className="overview-header premium-overview-header">
        <div className="overview-header-copy">
          <span className="section-kicker">Company Intelligence</span>
          <h2 className="overview-title">Stock Overview</h2>
          <div className="overview-company-name">{companyName}</div>
          <div className="overview-company-symbol">{displaySymbol}</div>

          <div className="overview-header-chips">
            <span className="overview-chip">{data.sector || "Sector N/A"}</span>
            <span className="overview-chip">{quote.exchange || "Exchange N/A"}</span>
            <span className="overview-chip">
              {data.currency || quote.currency || "Currency N/A"}
            </span>
          </div>
        </div>

        <div className="overview-header-side">
          <div className="overview-hero-stat">
            <span>Market Cap</span>
            <strong>{formatMarketCap(data.market_cap ?? ratios.market_cap)}</strong>
          </div>
          <div className="overview-hero-stat">
            <span>Price</span>
            <strong>
              {formatCurrency(quote.price, data.currency ?? quote.currency)}
            </strong>
          </div>
        </div>
      </div>

      <div className="overview-metrics-grid premium-overview-metrics-grid">
        <OverviewMetric label="Sector" value={data.sector || "N/A"} />
        <OverviewMetric label="Industry" value={data.industry || "N/A"} wide />
        <OverviewMetric
          label="P/E Ratio"
          value={formatNumber(ratios.pe_ttm)}
          highlight
        />
        <OverviewMetric label="P/B Ratio" value={formatNumber(ratios.pb)} />
        <OverviewMetric label="P/S TTM" value={formatNumber(ratios.ps_ttm)} />
        <OverviewMetric
          label="Dividend Yield"
          value={formatPercent(ratios.dividend_yield)}
        />
        <OverviewMetric label="Beta" value={formatNumber(ratios.beta)} />
        <OverviewMetric
          label="Profit Margin"
          value={formatPercent(ratios.profit_margin)}
        />
        <OverviewMetric
          label="Operating Margin"
          value={formatPercent(ratios.operating_margin)}
        />
        <OverviewMetric label="ROE" value={formatPercent(ratios.roe)} />
        <OverviewMetric label="ROA" value={formatPercent(ratios.roa)} />
        <OverviewMetric
          label="Debt to Equity"
          value={formatNumber(ratios.debt_to_equity)}
        />
        <OverviewMetric
          label="Current Ratio"
          value={formatNumber(ratios.current_ratio)}
        />
        <OverviewMetric
          label="Quick Ratio"
          value={formatNumber(ratios.quick_ratio)}
        />
      </div>

      <div className="overview-summary-panel premium-overview-summary-panel">
        <div className="overview-summary-header">
          <h3>Business Summary</h3>

          <div className="overview-summary-header-right">
            <span className="overview-summary-confidence">
              {summaryConfidence}
            </span>
            <span className="overview-summary-badge">AI profile</span>
          </div>
        </div>

        <div className={`firepulse-insight-card ${firePulse.tone}`}>
          <div className="firepulse-orb-shell firepulse-orb-business">
            <div className="firepulse-orb-gradient">
              <div className="firepulse-flame">🔥</div>
            </div>
          </div>

          <div className="firepulse-content">
            <div className="firepulse-topline">
              <div className="firepulse-heading-group">
                <span className="firepulse-kicker">AI analyst</span>
                <h4 className="firepulse-title">FirePulse Insight</h4>
              </div>

              <span className={`firepulse-badge ${firePulse.tone}`}>
                {firePulse.tone.toUpperCase()}
              </span>
            </div>

            <p className="firepulse-text">{firePulse.text}</p>

            <div className="firepulse-chips">
              <span className={`firepulse-chip ${strength.tone}`}>
                Profitability: {strength.text}
              </span>
              <span className={`firepulse-chip ${leverage.tone}`}>
                Leverage: {leverage.text}
              </span>
              <span className={`firepulse-chip ${efficiency.tone}`}>
                Efficiency: {efficiency.text}
              </span>
            </div>

            <div className="firepulse-meta">
              <span>Confidence: {summaryConfidence}</span>
            </div>
          </div>
        </div>

        <p className="overview-summary-text">
          <strong>{companyName}</strong> is a{" "}
          <span className="summary-inline-label">{data.sector || "N/A"}</span>{" "}
          sector company operating in the{" "}
          <span className="summary-inline-label">{data.industry || "N/A"}</span>{" "}
          space. The business currently shows{" "}
          <span className={`summary-inline-signal ${strength.tone}`}>
            {strength.text}
          </span>{" "}
          profitability, with return on equity at{" "}
          <span className="summary-inline-value">
            {ratios.roe ? `${formatNumber(ratios.roe)}%` : "N/A"}
          </span>
          . Balance-sheet leverage appears{" "}
          <span className={`summary-inline-signal ${leverage.tone}`}>
            {leverage.text}
          </span>
          , with debt-to-equity at{" "}
          <span className="summary-inline-value">
            {formatNumber(ratios.debt_to_equity)}
          </span>
          . Operating efficiency looks{" "}
          <span className={`summary-inline-signal ${efficiency.tone}`}>
            {efficiency.text}
          </span>
          , supported by a profit margin of{" "}
          <span className="summary-inline-value">
            {ratios.profit_margin
              ? `${formatNumber(ratios.profit_margin)}%`
              : "N/A"}
          </span>
          .
        </p>

        <button
          type="button"
          className="overview-summary-toggle premium-overview-summary-toggle"
          onClick={() => setShowDetailedSummary((prev) => !prev)}
        >
          {showDetailedSummary ? "Hide detailed analysis" : "Show detailed analysis"}
        </button>

        {showDetailedSummary && (
          <div className="overview-summary-details premium-overview-summary-details">
            <div className="overview-summary-detail-card">
              <span>ROE</span>
              <strong>{ratios.roe ? `${formatNumber(ratios.roe)}%` : "N/A"}</strong>
              <p>
                Indicates how effectively shareholder capital is being used to
                generate returns.
              </p>
            </div>

            <div className="overview-summary-detail-card">
              <span>Debt to Equity</span>
              <strong>{formatNumber(ratios.debt_to_equity)}</strong>
              <p>
                Reflects the company&apos;s leverage profile and balance-sheet risk.
              </p>
            </div>

            <div className="overview-summary-detail-card">
              <span>Profit Margin</span>
              <strong>
                {ratios.profit_margin
                  ? `${formatNumber(ratios.profit_margin)}%`
                  : "N/A"}
              </strong>
              <p>
                Shows how much profit the company retains from revenue after costs.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default StockOverview;
