import { memo } from "react";
import useStockRatios from "../../hooks/useStockRatios";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import SectionCard from "../common/SectionCard";

function getMetricValue(data, keys = []) {
  for (const key of keys) {
    const value = data?.[key];
    if (value !== null && value !== undefined && value !== "") {
      return value;
    }
  }
  return null;
}

function formatRatio(value) {
  if (value === null || value === undefined || value === "") return "N/A";
  const num = Number(value);
  if (!Number.isFinite(num)) return "N/A";
  return num.toFixed(2);
}

function formatPercentRatio(value) {
  if (value === null || value === undefined || value === "") return "N/A";
  const num = Number(value);
  if (!Number.isFinite(num)) return "N/A";
  return `${num.toFixed(2)}%`;
}

function RatioCard({ label, value }) {
  return (
    <div className="ratio-stat-card">
      <span className="ratio-stat-label">{label}</span>
      <strong className="ratio-stat-value">{value}</strong>
    </div>
  );
}

function RatioGroup({ title, subtitle, insight, children }) {
  return (
    <SectionCard title={title} subtitle={subtitle} className="section-card--soft">
      <div className="content-cluster">
        <div className="grid-12">{children}</div>

        <div className="section-divider" />

        <div className="ratio-group-insight-box">
          <span className="ratio-group-insight-label">FirePulse Insight</span>
          <p>{insight}</p>
        </div>
      </div>
    </SectionCard>
  );
}

function RatiosPanel({ selectedSymbol }) {
  const { data, loading, error } = useStockRatios(selectedSymbol);

  const peValue = getMetricValue(data, ["pe_ttm", "pe_ratio", "trailing_pe"]);
  const pbValue = getMetricValue(data, ["pb", "price_to_book", "pb_ratio"]);
  const psValue = getMetricValue(data, ["ps_ttm", "ps", "price_to_sales"]);

  const roeValue = getMetricValue(data, ["roe", "return_on_equity"]);
  const roaValue = getMetricValue(data, ["roa", "return_on_assets"]);
  const marginValue = getMetricValue(data, ["profit_margin", "margin", "net_margin"]);

  const betaValue = getMetricValue(data, ["beta"]);
  const debtValue = getMetricValue(data, ["debt_to_equity", "de_ratio"]);
  const currentRatioValue = getMetricValue(data, ["current_ratio"]);
  const quickRatioValue = getMetricValue(data, ["quick_ratio"]);

  return (
    <SectionCard
      title="Financial Ratios"
      subtitle="Valuation, profitability, and risk insights"
      className="ratios-panel premium-ratios-panel premium-ratios-panel-v2 ultra-ratios-panel"
    >
      {loading && <LoadingSpinner text="Analyzing ratios..." />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && data && (
        <div className="section-stack">
          <RatioGroup
            title="Valuation"
            subtitle="Market pricing"
            insight="Valuation helps identify if the stock is overpriced or fairly valued."
          >
            <div className="grid-span-4">
              <RatioCard label="P/E" value={formatRatio(peValue)} />
            </div>
            <div className="grid-span-4">
              <RatioCard label="P/B" value={formatRatio(pbValue)} />
            </div>
            <div className="grid-span-4">
              <RatioCard label="P/S" value={formatRatio(psValue)} />
            </div>
          </RatioGroup>

          <RatioGroup
            title="Profitability"
            subtitle="Earnings strength"
            insight="Higher profitability indicates stronger business efficiency."
          >
            <div className="grid-span-4">
              <RatioCard label="ROE" value={formatPercentRatio(roeValue)} />
            </div>
            <div className="grid-span-4">
              <RatioCard label="ROA" value={formatPercentRatio(roaValue)} />
            </div>
            <div className="grid-span-4">
              <RatioCard label="Margin" value={formatPercentRatio(marginValue)} />
            </div>
          </RatioGroup>

          <RatioGroup
            title="Risk & Liquidity"
            subtitle="Balance-sheet resilience"
            insight="Risk metrics show how stable the company may be during market stress and how comfortably it can meet obligations."
          >
            <div className="grid-span-3">
              <RatioCard label="Beta" value={formatRatio(betaValue)} />
            </div>
            <div className="grid-span-3">
              <RatioCard label="Debt / Equity" value={formatRatio(debtValue)} />
            </div>
            <div className="grid-span-3">
              <RatioCard label="Current Ratio" value={formatRatio(currentRatioValue)} />
            </div>
            <div className="grid-span-3">
              <RatioCard label="Quick Ratio" value={formatRatio(quickRatioValue)} />
            </div>
          </RatioGroup>
        </div>
      )}
    </SectionCard>
  );
}

export default memo(RatiosPanel);