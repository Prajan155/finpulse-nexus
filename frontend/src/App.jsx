import { useEffect, useMemo, useState } from "react";
import Dashboard from "./pages/Dashboard";
import Portfolio from "./pages/Portfolio";
import ComparePage from "./pages/ComparePage";
import Login from "./pages/Login";
import AuthLoadingScreen from "./components/common/AuthLoadingScreen";
import { getCurrentUser } from "./services/authService";
import AppLayout from "./components/layout/AppLayout";
import WatchlistPage from "./pages/WatchlistPage";

function App() {
  const [selectedSymbol, setSelectedSymbol] = useState("RELIANCE.NS");
  const [activePage, setActivePage] = useState("dashboard");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [bootLoading, setBootLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setBootLoading(false);
        return;
      }

      try {
        await getCurrentUser();
        setIsLoggedIn(true);
      } catch (error) {
        console.error("Auth bootstrap failed:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setIsLoggedIn(false);
      } finally {
        setBootLoading(false);
      }
    };

    checkAuth();
  }, []);

  useEffect(() => {
    const handleNavigate = (event) => {
      const nextPage = event?.detail?.page;
      const nextSymbol = event?.detail?.symbol;

      if (nextSymbol) {
        setSelectedSymbol(String(nextSymbol).toUpperCase().trim());
      }

      if (nextPage && nextPage !== activePage) {
        setPageLoading(true);

        window.setTimeout(() => {
          setActivePage(nextPage);
          setPageLoading(false);
        }, 220);
      }
    };

    window.addEventListener("finpulse:navigate", handleNavigate);

    return () => {
      window.removeEventListener("finpulse:navigate", handleNavigate);
    };
  }, [activePage]);

  useEffect(() => {
  const handleForcedLogout = () => {
    setIsLoggedIn(false);
    setActivePage("dashboard");
  };

  window.addEventListener("finpulse:logout", handleForcedLogout);

  return () => {
    window.removeEventListener("finpulse:logout", handleForcedLogout);
  };
}, []);

  const handleLoginSuccess = () => {
    setAuthLoading(true);

    window.setTimeout(() => {
      setIsLoggedIn(true);
      setAuthLoading(false);
    }, 900);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    setActivePage("dashboard");
    setSelectedSymbol("RELIANCE.NS");
  };

  const sharedLayoutProps = useMemo(
    () => ({
      selectedSymbol,
      setSelectedSymbol,
      activePage,
      setActivePage,
      onLogout: handleLogout,
    }),
    [selectedSymbol, activePage]
  );

  const pageComponent = useMemo(() => {
    switch (activePage) {
      case "portfolio":
        return <Portfolio selectedSymbol={selectedSymbol} />;

      case "compare":
        return <ComparePage selectedSymbol={selectedSymbol} />;

      case "watchlist":
        return (
          <WatchlistPage
            selectedSymbol={selectedSymbol}
            setSelectedSymbol={setSelectedSymbol}
            setActivePage={setActivePage}
          />
        );

      case "dashboard":
      default:
        return <Dashboard selectedSymbol={selectedSymbol} />;
    }
  }, [activePage, selectedSymbol]);

  if (bootLoading || authLoading) {
    return <AuthLoadingScreen message="Entering FinPulse Nexus..." />;
  }

  if (!isLoggedIn) {
    return <Login onLogin={handleLoginSuccess} />;
  }

  return (
    <AppLayout {...sharedLayoutProps}>
      {pageLoading ? (
        <AuthLoadingScreen message="Switching workspace..." />
      ) : (
        pageComponent
      )}
    </AppLayout>
  );
}

export default App;