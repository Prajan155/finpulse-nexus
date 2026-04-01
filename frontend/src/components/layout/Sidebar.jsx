import logo from "../../assets/logo.png";
import { Flame } from "lucide-react";

function Sidebar({ activePage, setActivePage, isProUser = false }) {
  const navItems = [
    { key: "dashboard", label: "Dashboard", icon: "◫", badge: "Core" },
    { key: "portfolio", label: "Portfolio", icon: "◎", badge: "Live" },
    {
      key: "compare",
      label: "Compare",
      icon: "⇄",
      badge: isProUser ? "Pro Active" : "Pro Demo",
    },
    { key: "watchlist", label: "Watchlist", icon: "★", badge: "Track" },
  ];

  const handleNavigate = (pageKey) => {
    if (!pageKey || pageKey === activePage) return;
    setActivePage?.(pageKey);
  };

  return (
    <aside className="sidebar premium-sidebar firepulse-sidebar ultra-sidebar">
      <div className="sidebar-brand-card firepulse-brand ultra-sidebar-brand">
        <div className="sidebar-brand ultra-sidebar-brand-row">
          <div className="brand-logo firepulse-logo ultra-brand-logo">
            <img src={logo} alt="FinPulse Nexus" />
          </div>

          <div className="brand-text ultra-brand-text">
            <h1>
              <span className="gradient-text">FinPulse</span>
              <br />
              NEXUS
            </h1>
            <p className="ultra-brand-tagline">Market intelligence terminal</p>
          </div>
        </div>

        <div className="sidebar-brand-panel firepulse-ai-panel ultra-ai-panel">
          <span className="panel-label">AI Engine</span>

          <strong className="panel-value">
            <Flame size={18} />
            FirePulse
          </strong>

          <span className="ultra-ai-subtext">
            Real-time signals, AI conviction, and research-grade insights
          </span>
        </div>
      </div>

      <nav className="premium-sidebar-nav ultra-sidebar-nav">
        <div className="sidebar-nav-section-label">Workspace</div>

        {navItems.map((item) => {
          const isActive = activePage === item.key;

          return (
            <button
              key={item.key}
              className={`premium-nav-btn firepulse-nav-btn ultra-nav-btn ${
                isActive ? "active" : ""
              }`}
              onClick={() => handleNavigate(item.key)}
              aria-current={isActive ? "page" : undefined}
            >
              <span className="nav-btn-icon">{item.icon}</span>

              <span className="nav-btn-copy">
                <span className="nav-btn-label">{item.label}</span>
                <span className="nav-btn-subtext">{item.badge}</span>
              </span>

              <span className="ultra-nav-arrow">›</span>
              <span className="nav-hover-glow" />
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer-card firepulse-footer ultra-sidebar-footer">
        <div className="sidebar-footer-label">
          {isProUser ? "Pro Mode Enabled" : "Free Mode"}
        </div>
        <p>
          {isProUser
            ? "All premium intelligence flows are unlocked across the workspace."
            : "Upgrade to unlock FirePulse intelligence, forecasts, and advanced comparison layers."}
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;