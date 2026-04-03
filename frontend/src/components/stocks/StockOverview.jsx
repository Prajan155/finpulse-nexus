import { useEffect, useMemo, useState } from "react";
import apiRequest from "../../api/client";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import { formatCurrency } from "../../utils/currency";

function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function pickNumber(...values) {
  for (const value of values) {
    const num = toNumber(value);
    if (num !== null) return num;
  }
  return null;
}

function pickText(...values) {
  for (const value of values) {
    if (value === null || value === undefined) continue;
    const text = String(value).trim();
    if (text) return text;
  }
  return null;
}

function formatMarketCap(value) {
  const num = toNumber(value);
  if (num === null || num <= 0) return "N/A";
  if (num >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  return num.toLocaleString("en-IN");
}

function formatNumber(value) {
  const num = toNumber(value);
  if (num === null) return "N/A";
  return num.toFixed(2);
}

function formatPercent(value) {
  const num = toNumber(value);
  if (num === null) return "N/A";
  return `${num.toFixed(2)}%`;
}

function getStrengthLabel(roe) {
  const value = toNumber(roe);
  if (value === null) return { text: "undetermined", tone: "neutral" };
  if (value > 15) return { text: "strong", tone: "positive" };
  if (value > 8) return { text: "moderate", tone: "neutral" };
  return { text: "weak", tone: "negative" };
}

function getLeverageLabel(debtToEquity) {
  const value = toNumber(debtToEquity);
  if (value === null) return { text: "undetermined", tone: "neutral" };
  if (value < 1) return { text: "low", tone: "positive" };
  if (value < 2) return { text: "manageable", tone: "neutral" };
  return { text: "elevated", tone: "negative" };
}

function getEfficiencyLabel(profitMargin) {
  const value = toNumber(profitMargin);
  if (value === null) return { text: "undetermined", tone: "neutral" };
  if (value > 15) return { text: "healthy", tone: "positive" };
  if (value > 8) return { text: "stable", tone: "neutral" };
  return { text: "thin", tone: "negative" };
}

function getSummaryConfidence(roe, debtToEquity, profitMargin) {
  const count = [roe, debtToEquity, profitMargin].filter(
    (value) => toNumber(value) !== null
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

function normalizeOverviewPayload(payload, symbol) {
  const data = payload || {};
  const quoteSource =
    data.quote ||
    data.quote_data ||
    data.stock ||
    data.price_data ||
    {};

  const ratiosSource =
    data.ratios ||
    data.ratio_data ||
    data.metrics ||
    {};

  const profileSource =
    data.profile ||
    data.company_profile ||
    data.company ||
    {};

  const overview = {
    symbol: pickText(
      data.symbol,
      quoteSource.symbol,
      profileSource.symbol,
      symbol
    ),
    companyName: pickText(
      quoteSource.name,
      quoteSource.company_name,
      quoteSource.longName,
      quoteSource.shortName,
      data.name,
      profileSource.name,
      symbol
    ),
    exchange: pickText(
      quoteSource.exchange,
      data.exchange,
      profileSource.exchange
    ),
    market: pickText(
      quoteSource.market,
      data.market,
      profileSource.market
    ),
    currency: pickText(
      data.currency,
      quoteSource.currency,
      profileSource.currency,
      symbol?.endsWith(".NS") ? "INR" : "USD"
    ),
    sector: pickText(
      data.sector,
      profileSource.sector
    ),
    industry: pickText(
      data.industry,
      profileSource.industry
    ),
    market_cap: pickNumber(
      data.market_cap,
      ratiosSource.market_cap,
      profileSource.market_cap
    ),
    price: pickNumber(
      quoteSource.price,
      quoteSource.current_price,
      data.price,
      data.current_price
    ),
    ratios: {
      pe_ttm: pickNumber(
        ratiosSource.pe_ttm,
        data.pe_ttm,
        ratiosSource.pe_ratio,
        data.pe_ratio
      ),
      pb: pickNumber(
        ratiosSource.pb,
        data.pb,
        ratiosSource.price_to_book,
        data.price_to_book
      ),
      ps_ttm: pickNumber(
        ratiosSource.ps_ttm,
        data.ps_ttm,
        ratiosSource.ps,
        data.ps
      ),
      dividend_yield: pickNumber(
        ratiosSource.dividend_yield,
        data.dividend_yield
      ),
      beta: pickNumber(
        ratiosSource.beta,
        data.beta
      ),
      profit_margin: pickNumber(
        ratiosSource.profit_margin,
        data.profit_margin,
        ratiosSource.margin,
        data.margin,
        ratiosSource.net_margin,
        data.net_margin
      ),
      operating_margin: pickNumber(
        ratiosSource.operating_margin,
        data.operating_margin
      ),
      roe: pickNumber(
        ratiosSource.roe,
        data.roe,
        ratiosSource.return_on_equity,
        data.return_on_equity
      ),
      roa: pickNumber(
        ratiosSource.roa,
        data.roa,
        ratiosSource.return_on_assets,
        data.return_on_assets
      ),
      debt_to_equity: pickNumber(
        ratiosSource.debt_to_equity,
        data.debt_to_equity,
        ratiosSource.de_ratio,
        data.de_ratio
      ),
      current_ratio: pickNumber(
        ratiosSource.current_ratio,
        data.current_ratio
      ),
      quick_ratio: pickNumber(
        ratiosSource.quick_ratio,
        data.quick_ratio
      ),
    },
  };

  return overview;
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

    let ignore = false;

    const fetchOverview = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest(
          `/api/stocks/${encodeURIComponent(symbol)}/overview`
        );

        if (!ignore) {
          console.log("RAW OVERVIEW RESPONSE:", response);
          const normalized = normalizeOverviewPayload(response, symbol);
          console.log("NORMALIZED OVERVIEW:", normalized);
          setData(normalized);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Overview fetch failed:", err);
          setError(err?.message || "Failed to load stock overview.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchOverview();

    return () => {
      ignore = true;
    };
  }, [symbol]);

  const derived = useMemo(() => {
    if (!data) return null;

    const ratios = data.ratios || {};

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
      ...data,
      strength,
      leverage,
      efficiency,
      summaryConfidence,
      firePulse,
    };
  }, [data]);

  if (loading) {
    return <LoadingSpinner text="Loading stock overview..." />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (!derived) {
    return null;
  }

  const {
    companyName,
    symbol: displaySymbol,
    exchange,
    market,
    currency,
    sector,
    industry,
    market_cap,
    price,
    ratios,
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
          <div className="overview-company-name">{companyName || "N/A"}</div>
          <div className="overview-company-symbol">{displaySymbol || symbol}</div>

          <div className="overview-header-chips">
            <span className="overview-chip">{sector || "Sector N/A"}</span>
            <span className="overview-chip">
              {exchange || market || "Exchange N/A"}
            </span>
            <span className="overview-chip">{currency || "Currency N/A"}</span>
          </div>
        </div>

        <div className="overview-header-side">
          <div className="overview-hero-stat">
            <span>Market Cap</span>
            <strong>{formatMarketCap(market_cap)}</strong>
          </div>
          <div className="overview-hero-stat">
            <span>Price</span>
            <strong>
              {toNumber(price) !== null ? formatCurrency(price, currency) : "N/A"}
            </strong>
          </div>
        </div>
      </div>

      <div className="overview-metrics-grid premium-overview-metrics-grid">
        <OverviewMetric label="Sector" value={sector || "N/A"} />
        <OverviewMetric label="Industry" value={industry || "N/A"} wide />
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
          <strong>{companyName || "This company"}</strong> is a{" "}
          <span className="summary-inline-label">{sector || "N/A"}</span>{" "}
          sector company operating in the{" "}
          <span className="summary-inline-label">{industry || "N/A"}</span>{" "}
          space. The business currently shows{" "}
          <span className={`summary-inline-signal ${strength.tone}`}>
            {strength.text}
          </span>{" "}
          profitability, with return on equity at{" "}
          <span className="summary-inline-value">
            {formatPercent(ratios.roe)}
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
            {formatPercent(ratios.profit_margin)}
          </span>
          .
        </p>

        <button
          type="button"
          className="overview-summary-toggle premium-overview-summary-toggle"
          onClick={() => setShowDetailedSummary((prev) => !prev)}
        >
          {showDetailedSummary
            ? "Hide detailed analysis"
            : "Show detailed analysis"}
        </button>

        {showDetailedSummary && (
          <div className="overview-summary-details premium-overview-summary-details">
            <div className="overview-summary-detail-card">
              <span>ROE</span>
              <strong>{formatPercent(ratios.roe)}</strong>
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
              <strong>{formatPercent(ratios.profit_margin)}</strong>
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