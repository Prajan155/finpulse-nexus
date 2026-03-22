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

function Dashboard({ selectedSymbol }) {
  return (
    <div className="dashboard-page premium-dashboard-page ultra-dashboard-page">
      <section className="page-header dashboard-hero-header ultra-dashboard-hero">
        <div className="dashboard-hero-copy">
          <p className="dashboard-kicker">AI RESEARCH TERMINAL</p>
          <h1 className="page-title">FinPulse Nexus Dashboard</h1>
          <p className="page-subtitle">
            Premium equity intelligence, forecasting, and decision support for{" "}
            <span className="dashboard-symbol-highlight">{selectedSymbol}</span>
          </p>
        </div>

        <div className="dashboard-hero-pills">
          <div className="dashboard-hero-pill">
            <span>Mode</span>
            <strong>Live Analysis</strong>
          </div>
          <div className="dashboard-hero-pill">
            <span>Engine</span>
            <strong>FirePulse AI</strong>
          </div>
          <div className="dashboard-hero-pill">
            <span>Market</span>
            <strong>NSE Focus</strong>
          </div>
        </div>
      </section>

      <div className="dashboard-firepulse-shell">
        <FirePulsePanel
          title="FirePulse Market Summary"
          subtitle={`Signal intelligence for ${selectedSymbol}`}
          summary={{
            best: selectedSymbol,
            risk: "Correlation Risk",
            top: "Recommendation Engine",
            avoid: "Weak Momentum",
          }}
        />
      </div>

      <section className="dashboard-top-stack">
        <StockHeaderStrip selectedSymbol={selectedSymbol} />
        <StockOverview symbol={selectedSymbol} />
      </section>

      <section className="dashboard-insights-grid premium-dashboard-insights-grid ultra-dashboard-insights-grid">
        <StockSummaryCard selectedSymbol={selectedSymbol} />
        <RecommendationCard selectedSymbol={selectedSymbol} />
      </section>

      <section className="dashboard-analysis-stack ultra-dashboard-analysis-stack">
        <div className="dashboard-analysis-card">
          <PriceChart selectedSymbol={selectedSymbol} />
        </div>

        <div className="dashboard-analysis-card">
          <ForecastChart symbol={selectedSymbol} />
        </div>

        <div className="dashboard-analysis-card">
          <RevenueExpensesChart selectedSymbol={selectedSymbol} />
        </div>

        <div className="dashboard-analysis-card">
          <RatiosPanel selectedSymbol={selectedSymbol} />
        </div>

        <div className="dashboard-analysis-card">
          <CorrelationHeatmap selectedSymbol={selectedSymbol} />
        </div>
      </section>
    </div>
  );
}

export default Dashboard;