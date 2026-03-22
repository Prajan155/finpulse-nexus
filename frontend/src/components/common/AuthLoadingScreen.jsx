function AuthLoadingScreen({ message = "Entering FinPulse Nexus..." }) {
  return (
    <div className="auth-loading-screen">
      <div className="auth-loading-card">
        <div className="auth-loading-orb-shell">
          <div className="auth-loading-ring auth-loading-ring-base" />
          <div className="auth-loading-ring auth-loading-ring-spin" />
          <div className="auth-loading-ring auth-loading-ring-inner" />

          <div className="auth-loading-core">
            <span className="auth-loading-core-mark">◉</span>
          </div>
        </div>

        <h2 className="auth-loading-title">FinPulse Nexus</h2>
        <p className="auth-loading-message">{message}</p>

        <div className="auth-loading-dots">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}

export default AuthLoadingScreen;