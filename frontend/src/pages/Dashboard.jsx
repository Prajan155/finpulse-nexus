import { useEffect, useState } from "react";
import FirePulsePanel from "../components/fireboy/FireboyPanel";
import StockSummaryCard from "../components/dashboard/StockSummaryCard";
import RecommendationCard from "../components/dashboard/RecommendationCard";
import StockHeaderStrip from "../components/dashboard/StockHeaderStrip";
import PriceChart from "../components/charts/PriceChart";
import RevenueExpensesChart from "../components/charts/RevenueExpensesChart";
import RatiosPanel from "../components/dashboard/RatiosPanel";
import CorrelationHeatmap from "../components/dashboard/CorrelationHeatmap";
import StockOverview from "../components/stocks/StockOverview";
import ForecastChart from "../components/charts/ForecastChart";

import SectionCard from "../components/common/SectionCard";
import AppButton from "../components/common/AppButton";

function DeferredBlock({ ready, children, title }) {
  if (ready) return children;

  return (
    <div className="content-cluster locked-feature premium-locked-panel">
      <h3>{title}</h3>
      <p>Preparing this panel…</p>
    </div>
  );
}

function Dashboard({ selectedSymbol, isProUser, onToggleProMode }) {
  const [showMidHeavy, setShowMidHeavy] = useState(false);
  const [showHeavy, setShowHeavy] = useState(false);
  const [showProHeavy, setShowProHeavy] = useState(false);

  useEffect(() => {
    setShowMidHeavy(false);
    setShowHeavy(false);
    setShowProHeavy(false);

    const t1 = window.setTimeout(() => setShowMidHeavy(true), 150);
    const t2 = window.setTimeout(() => setShowHeavy(true), 700);
    const t3 = window.setTimeout(() => setShowProHeavy(true), 1100);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [selectedSymbol, isProUser]);

  return (
    <div className="dashboard-page premium-dashboard-page ultra-dashboard-page">
      <section className="dashboard-hero-v2">
        <div className="dashboard-hero-v2-copy">
          <span className="dashboard-hero-kicker">AI RESEARCH TERMINAL</span>
          <h1 className="dashboard-hero-title">FinPulse Nexus</h1>
          <p className="dashboard-hero-description">
            Deep market intelligence for{" "}
            <span className="dashboard-hero-symbol">{selectedSymbol}</span>
            , powered by FirePulse AI, live pricing, and structured signal
            analysis.
          </p>
        </div>

        <div className="dashboard-hero-v2-pills">
          <div className="dashboard-hero-v2-pill">
            <span>Workspace</span>
            <strong>Live Analysis</strong>
          </div>
          <div className="dashboard-hero-v2-pill">
            <span>Engine</span>
            <strong>FirePulse AI</strong>
          </div>
          <div className="dashboard-hero-v2-pill">
            <span>Access</span>
            <strong>{isProUser ? "PRO" : "FREE"}</strong>
          </div>
        </div>
      </section>

      <section className="dashboard-top-stack section-stack">
        <StockHeaderStrip selectedSymbol={selectedSymbol} />
        <StockOverview symbol={selectedSymbol} />
      </section>

      <section className="grid-12 dashboard-insights-grid ultra-dashboard-insights-grid">
        <div className="grid-span-6">
          <StockSummaryCard selectedSymbol={selectedSymbol} />
        </div>

        <div className="grid-span-6">
          <RecommendationCard selectedSymbol={selectedSymbol} />
        </div>
      </section>

      <SectionCard
        title="FirePulse AI Intelligence"
        subtitle={`Ask anything about ${selectedSymbol}`}
        variant="firepulse"
        className="dashboard-firepulse-shell"
      >
        <FirePulsePanel symbol={selectedSymbol} summary={{}} />
      </SectionCard>

      <section className="dashboard-analysis-stack ultra-dashboard-analysis-stack section-stack">
        <SectionCard
          title="Price Action"
          subtitle={`Live market structure for ${selectedSymbol}`}
        >
          <PriceChart selectedSymbol={selectedSymbol} />
        </SectionCard>

        <SectionCard
          title="AI Forecast"
          subtitle="Predictive price intelligence"
          className="premium-lock-card"
          actions={
            !isProUser ? (
              <AppButton onClick={onToggleProMode}>Switch to Pro</AppButton>
            ) : null
          }
        >
          {!isProUser ? (
            <div className="content-cluster locked-feature premium-locked-panel">
              <h3>🔒 AI Forecast</h3>
              <p>Unlock predictive price intelligence</p>
            </div>
          ) : (
            <DeferredBlock ready={showMidHeavy} title="Forecast engine">
              <ForecastChart symbol={selectedSymbol} />
            </DeferredBlock>
          )}
        </SectionCard>

        <SectionCard
          title="Financial Performance"
          subtitle="Revenue and expense flow"
        >
          <DeferredBlock ready={showMidHeavy} title="Financial performance">
            <RevenueExpensesChart selectedSymbol={selectedSymbol} />
          </DeferredBlock>
        </SectionCard>

        <DeferredBlock ready={showHeavy} title="Financial ratios">
          <RatiosPanel selectedSymbol={selectedSymbol} />
        </DeferredBlock>

        <SectionCard
          title="Correlation Intelligence"
          subtitle="Portfolio-level relationship mapping"
          className="premium-lock-card"
          actions={
            !isProUser ? (
              <AppButton onClick={onToggleProMode}>Switch to Pro</AppButton>
            ) : null
          }
        >
          {!isProUser ? (
            <div className="content-cluster locked-feature premium-locked-panel">
              <h3>🔒 Correlation Intelligence</h3>
              <p>Understand portfolio-level risk</p>
            </div>
          ) : (
            <DeferredBlock ready={showProHeavy} title="Correlation engine">
              <CorrelationHeatmap selectedSymbol={selectedSymbol} />
            </DeferredBlock>
          )}
        </SectionCard>
      </section>
    </div>
  );
}

export default Dashboard;