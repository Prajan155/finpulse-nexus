function LandingPage({ onGetStarted, onViewDemo }) {
  return (
    <div className="landing-page premium-landing">
      <div className="landing-hero">
        <h1 className="gradient-text">FinPulse Nexus</h1>

        <p className="hero-subtitle">
          AI-powered stock intelligence platform built for smarter investing decisions
        </p>

        <div className="landing-actions">
          <button
            className="primary-btn premium-btn"
            onClick={onGetStarted}
          >
            Get Started
          </button>

          <button
            className="secondary-btn premium-btn"
            onClick={onViewDemo}
          >
            View Demo
          </button>
        </div>
      </div>

      <div className="landing-features premium-features-grid">
        <div className="feature-card premium-feature">
          <h3>◉ FirePulse AI</h3>
          <p>Real-time intelligence on stocks, portfolio &amp; decisions</p>
        </div>

        <div className="feature-card premium-feature">
          <h3>📊 Portfolio Intelligence</h3>
          <p>Track risk, diversification &amp; performance instantly</p>
        </div>

        <div className="feature-card premium-feature">
          <h3>⚔️ Smart Compare</h3>
          <p>Identify winners with AI-driven analysis</p>
        </div>

        <div className="feature-card premium-feature">
          <h3>⭐ Watchlist Engine</h3>
          <p>Monitor opportunities with FirePulse insights</p>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;