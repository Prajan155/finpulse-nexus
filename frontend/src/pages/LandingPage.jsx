function LandingPage({ onGetStarted, onViewDemo }) {
  const features = [
    {
      icon: "🔥",
      title: "FirePulse AI",
      text: "Real-time intelligence on stocks, portfolio conviction, and next-best actions.",
    },
    {
      icon: "📊",
      title: "Portfolio Intelligence",
      text: "Track risk, diversification, performance, and concentration in one premium workflow.",
    },
    {
      icon: "⚔️",
      title: "Smart Compare",
      text: "Identify relative winners faster with side-by-side AI-powered stock analysis.",
    },
    {
      icon: "⭐",
      title: "Watchlist Engine",
      text: "Monitor high-conviction opportunities with live FirePulse signals and alerts.",
    },
  ];

  const highlights = [
    "AI-powered portfolio decisions",
    "Orange + blue FirePulse interface",
    "Built for smarter investing workflows",
  ];

  return (
    <div className="landing-page premium-landing firepulse-landing-v2">
      <div className="landing-bg-grid" />
      <div className="landing-bg-orb landing-bg-orb-blue" />
      <div className="landing-bg-orb landing-bg-orb-orange" />

      <section className="landing-hero landing-hero-v2">
        <div className="landing-hero-copy">
          <div className="landing-badge">
            <span className="landing-badge-icon">🔥</span>
            <span>FirePulse Intelligence Engine</span>
          </div>

          <h1 className="landing-title">
            Welcome to
            <span className="landing-title-gradient"> FinPulse Nexus </span>
          </h1>

          <h2 className="landing-hero-mainline">
            Your AI-Powered Stock Intelligence Platform
          </h2>

          <p className="hero-subtitle landing-subtitle-v2">
            FinPulse Nexus brings together stock research, portfolio analytics,
            smart comparison, and FirePulse AI into one premium investing
            experience.
          </p>

          <div className="landing-actions landing-actions-v2">
            <button
              className="primary-btn premium-btn landing-primary-btn"
              onClick={onGetStarted}
            >
              Get Started
            </button>

            <button
              className="secondary-btn premium-btn landing-secondary-btn"
              onClick={onViewDemo}
            >
              View Demo
            </button>
          </div>

          <div className="landing-highlight-row">
            {highlights.map((item) => (
              <span key={item} className="landing-highlight-pill">
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="landing-hero-visual">
          <div className="landing-visual-card landing-visual-card-main">
            <div className="landing-visual-card-top">
              <span className="landing-visual-kicker">Live FirePulse Read</span>
              <span className="landing-live-dot">● Live</span>
            </div>

            <h3>Portfolio Momentum Dashboard</h3>
            <p>
              See allocation, risk, concentration, and performance signals in a
              cleaner decision-ready interface.
            </p>

            <div className="landing-visual-metrics">
              <div className="landing-visual-metric">
                <span>Signal Strength</span>
                <strong>87%</strong>
              </div>

              <div className="landing-visual-metric">
                <span>Rebalance Readiness</span>
                <strong>73%</strong>
              </div>
            </div>

            <div className="landing-progress-stack">
              <div className="landing-progress-block">
                <div className="landing-progress-label">
                  <span>Portfolio Quality</span>
                  <strong>87%</strong>
                </div>
                <div className="landing-progress-track">
                  <div
                    className="landing-progress-fill blue"
                    style={{ width: "87%" }}
                  />
                </div>
              </div>

              <div className="landing-progress-block">
                <div className="landing-progress-label">
                  <span>AI Confidence</span>
                  <strong>73%</strong>
                </div>
                <div className="landing-progress-track">
                  <div
                    className="landing-progress-fill orange"
                    style={{ width: "73%" }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="landing-visual-card landing-visual-card-float">
            <span className="landing-float-label">🔥 FirePulse Insight</span>
            <p>
              Strong portfolios are not just profitable — they are balanced,
              resilient, and decision-ready.
            </p>
          </div>
        </div>
      </section>

      <section className="landing-feature-section">
        <div className="landing-section-head">
          <p className="section-kicker firepulse-kicker">Core Capabilities</p>
          <h2 className="firepulse-title">Built for Smarter Investing Decisions</h2>
          <p className="chart-subtitle landing-section-subtitle">
            Everything you need to analyze, compare, monitor, and optimize with
            a premium FinPulse workflow.
          </p>
        </div>

        <div className="landing-features premium-features-grid landing-features-v2">
          {features.map((feature) => (
            <div key={feature.title} className="feature-card premium-feature landing-feature-card-v2">
              <div className="landing-feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-firepulse-band">
        <div className="landing-firepulse-band-copy">
          <p className="section-kicker firepulse-kicker">Why FinPulse</p>
          <h2 className="firepulse-title">A sharper workflow for modern stock research</h2>
          <p className="chart-subtitle">
            FinPulse helps you move from raw stock data to clearer portfolio
            action through premium analytics, cleaner visualization, and AI-backed
            decision support.
          </p>
        </div>

        <div className="landing-firepulse-band-grid">
          <div className="landing-band-card">
            <strong>Compare faster</strong>
            <span>Find winners with cleaner side-by-side analysis.</span>
          </div>
          <div className="landing-band-card">
            <strong>Allocate smarter</strong>
            <span>Detect concentration and rebalance before risk grows.</span>
          </div>
          <div className="landing-band-card">
            <strong>Act with confidence</strong>
            <span>Turn analysis into stronger conviction-driven decisions.</span>
          </div>
        </div>
      </section>

      <section className="landing-cta-section">
        <div className="landing-cta-card">
          <p className="section-kicker firepulse-kicker">Get Started</p>
          <h2 className="firepulse-title">Start building smarter today</h2>
          <p className="chart-subtitle">
            Use FirePulse AI, portfolio intelligence, compare tools, and premium
            stock workflows in one place.
          </p>

          <div className="landing-actions landing-actions-v2">
            <button
              className="primary-btn premium-btn landing-primary-btn"
              onClick={onGetStarted}
            >
              Get Started
            </button>

            <button
              className="secondary-btn premium-btn landing-secondary-btn"
              onClick={onViewDemo}
            >
              View Demo
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;