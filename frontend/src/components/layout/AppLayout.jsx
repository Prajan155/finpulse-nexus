import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function AppLayout({
  children,
  selectedSymbol,
  setSelectedSymbol,
  activePage,
  setActivePage,
  onLogout,
  onToggleProMode,
  isProUser = false,
}) {
  return (
    <div className="app-shell premium-shell firepulse-shell">
      
      {/* 🔥 GLOBAL BACKGROUND LAYERS */}
      <div className="firepulse-bg">
        <div className="firepulse-glow firepulse-glow-orange" />
        <div className="firepulse-glow firepulse-glow-blue" />
        <div className="firepulse-grid-overlay" />
      </div>

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isProUser={isProUser}
      />

      <div className="main-area premium-main-area">
        <div className="main-area-backdrop firepulse-backdrop" />

        <Topbar
          selectedSymbol={selectedSymbol}
          setSelectedSymbol={setSelectedSymbol}
          onLogout={onLogout}
          onToggleProMode={onToggleProMode}
          isProUser={isProUser}
        />

        <main className="content-area premium-content-area">
          <div className="page-surface firepulse-surface">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default AppLayout;