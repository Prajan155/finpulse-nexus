import logo from "../../assets/logo.png";

function Sidebar({ activePage, setActivePage }) {
  const navItems = [
    {
      key: "dashboard",
      label: "Dashboard",
      icon: "◫",
      badge: "Core",
    },
    {
      key: "portfolio",
      label: "Portfolio",
      icon: "◎",
      badge: "Live",
    },
    {
      key: "compare",
      label: "Compare",
      icon: "⇄",
      badge: "Pro",
    },
    {
      key: "watchlist",
      label: "Watchlist",
      icon: "★",
      badge: "Track",
    },
  ];

  const handleNavigate = (pageKey) => {
    if (!pageKey || pageKey === activePage) return;
    setActivePage(pageKey);
  };

  return (
    <aside className="sidebar premium-sidebar">
      <div className="sidebar-brand-card">
        <div className="sidebar-brand">
          <div className="brand-logo">
            <img src={logo} alt="FinPulse Nexus" />
          </div>

          <div className="brand-text">
            <h1>FinPulse</h1>
            <span>Nexus</span>
          </div>
        </div>

        <div className="sidebar-brand-panel">
          <span className="sidebar-brand-panel-label">AI Engine</span>
          <strong className="sidebar-brand-panel-value">FirePulse</strong>
        </div>
      </div>

      <nav className="premium-sidebar-nav" aria-label="Primary">
        <div className="sidebar-nav-section-label">Workspace</div>

        {navItems.map((item) => {
          const isActive = activePage === item.key;

          return (
            <button
              key={item.key}
              type="button"
              className={`premium-nav-btn ${isActive ? "active" : ""}`}
              onClick={() => handleNavigate(item.key)}
              aria-current={isActive ? "page" : undefined}
            >
              <span className="nav-btn-icon">{item.icon}</span>

              <span className="nav-btn-copy">
                <span className="nav-btn-label">{item.label}</span>
                <span className="nav-btn-subtext">{item.badge}</span>
              </span>

              {isActive ? (
                <span className="nav-btn-active-indicator" />
              ) : (
                <span className="nav-btn-arrow">›</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer-card">
        <div className="sidebar-footer-label">FirePulse Insight</div>
        <p className="sidebar-footer-text">
          Signal-ready workspace for tracking, comparing, and evaluating equity
          opportunities with a premium fintech interface.
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;