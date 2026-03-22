import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function AppLayout({
  children,
  selectedSymbol,
  setSelectedSymbol,
  activePage,
  setActivePage,
  onLogout,
}) {
  return (
    <div className="app-shell premium-shell">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <div className="main-area premium-main-area">
        <div className="main-area-backdrop" />

        <Topbar
          selectedSymbol={selectedSymbol}
          setSelectedSymbol={setSelectedSymbol}
          onLogout={onLogout}
        />

        <main className="content-area premium-content-area">
          <div className="page-surface">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default AppLayout;