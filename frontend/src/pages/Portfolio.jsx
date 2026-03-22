import FirePulsePanel from "../components/fireboy/FireboyPanel";
import PortfolioRiskAnalyzer from "../components/portfolio/PortfolioRiskAnalyzer";

function Portfolio({ selectedSymbol }) {
  return (
    <div className="portfolio-page premium-portfolio-page">
      <section className="page-header premium-page-header">
        <div>
          <p className="dashboard-kicker">PORTFOLIO INTELLIGENCE</p>
          <h1 className="page-title">Your Portfolio</h1>
          <p className="page-subtitle">
            AI-powered risk analysis, diversification insights, and optimization
          </p>
        </div>
      </section>

      <FirePulsePanel
        title="FirePulse Portfolio Intelligence"
        subtitle={`What you should do next with your portfolio${selectedSymbol ? ` while tracking ${selectedSymbol}` : ""}`}
        summary={{
          best: "Top Holding",
          risk: "Concentration Risk",
          top: "Best Opportunity",
          avoid: "Overexposed Asset",
        }}
      />

      <PortfolioRiskAnalyzer />
    </div>
  );
}

export default Portfolio;