import FirePulsePanel from "../components/fireboy/FireboyPanel";
import PortfolioRiskAnalyzer from "../components/portfolio/PortfolioRiskAnalyzer";
import SectionCard from "../components/common/SectionCard";
import AppButton from "../components/common/AppButton";

function Portfolio({
  selectedSymbol,
  isProUser = false,
  onToggleProMode,
  setSelectedSymbol,
  setActivePage,
  portfolioPositions = [],
}) {
  const holdingCount = Array.isArray(portfolioPositions)
    ? portfolioPositions.length
    : 0;

  return (
    <div className="portfolio-page premium-portfolio-page portfolio-page-v2">
      <section className="page-header premium-page-header portfolio-page-header-v2">
        <div className="portfolio-page-header-copy">
          <p className="dashboard-kicker">PORTFOLIO INTELLIGENCE</p>
          <h1 className="page-title">Your Portfolio Engine</h1>
          <p className="page-subtitle">
            AI-powered risk scoring, optimization, and decision support
          </p>
        </div>

        <div className="portfolio-page-header-badges">
          <span className="metric-pill">🔥 FirePulse</span>
          <span className="metric-pill">📊 Portfolio AI</span>
          <span className="metric-pill">
            {holdingCount > 0 ? `${holdingCount} Holdings Live` : "Awaiting Holdings"}
          </span>
        </div>
      </section>

      <div className="portfolio-page-stack">
        <section className="portfolio-page-section">
          <SectionCard
            title="FirePulse Portfolio Engine"
            subtitle="What you should do next"
            variant="firepulse"
            className="portfolio-firepulse-shell"
          >
            <FirePulsePanel
              title="FirePulse Portfolio Engine"
              subtitle="What you should do next"
              summary={{
                best:
                  portfolioPositions.length > 0
                    ? `${portfolioPositions.length} holdings loaded`
                    : selectedSymbol || "Top performing holding",
                risk:
                  portfolioPositions.length > 0
                    ? "Diversification and concentration risk"
                    : "Overexposure risk",
                top:
                  portfolioPositions.length > 0
                    ? "Portfolio rebalance opportunity"
                    : "Rebalance opportunity",
                avoid:
                  portfolioPositions.length > 0
                    ? "Weak allocation or high concentration"
                    : "Weak allocation",
              }}
              symbol={null}
              portfolio={portfolioPositions}
            />
          </SectionCard>
        </section>

        {!isProUser && (
          <section className="portfolio-page-section">
            <SectionCard
              title="Unlock Full Portfolio Intelligence"
              subtitle="Advanced risk models, AI rebalancing, and deeper insights"
              className="portfolio-upgrade-banner portfolio-upgrade-banner-v2"
              actions={
                <AppButton onClick={onToggleProMode}>Switch to Pro Mode</AppButton>
              }
            >
              <p>
                Upgrade to access premium portfolio analytics, better allocation
                guidance, and stronger FirePulse decision support.
              </p>
            </SectionCard>
          </section>
        )}

        <section className="portfolio-page-section portfolio-page-section-main">
          <PortfolioRiskAnalyzer
            setSelectedSymbol={setSelectedSymbol}
            setActivePage={setActivePage}
            isProUser={isProUser}
            onToggleProMode={onToggleProMode}
          />
        </section>
      </div>
    </div>
  );
}

export default Portfolio;