import { useEffect, useMemo, useState } from "react";
import Dashboard from "./pages/Dashboard";
import Portfolio from "./pages/Portfolio";
import ComparePage from "./pages/ComparePage";
import Login from "./pages/Login";
import LandingPage from "./pages/LandingPage";
import AuthLoadingScreen from "./components/common/AuthLoadingScreen";
import { getCurrentUser } from "./services/authService";
import AppLayout from "./components/layout/AppLayout";
import WatchlistPage from "./pages/WatchlistPage";
import usePortfolioOverview from "./hooks/usePortfolioOverview";

const DEFAULT_SYMBOL = "RELIANCE.NS";
const DEMO_SESSION_KEY = "finpulse_demo_session";
const DEMO_PRO_MODE_KEY = "finpulse_demo_pro_mode";
const THEME_KEY = "finpulse_theme";

function App() {
  const [selectedSymbol, setSelectedSymbol] = useState(DEFAULT_SYMBOL);
  const [activePage, setActivePage] = useState("dashboard");
  const [appView, setAppView] = useState("landing");
  const [isProUser, setIsProUser] = useState(false);
  const [bootLoading, setBootLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem(THEME_KEY);
    return savedTheme === "light" ? "light" : "dark";
  });

  const demoPositions = [
    { symbol: "RELIANCE.NS", quantity: 10, average_price: 2500 },
    { symbol: "TCS.NS", quantity: 5, average_price: 3500 },
  ];

  const { data: portfolioData } = usePortfolioOverview(demoPositions);
  const rawPositions = portfolioData?.holdings || [];

  const totalValue = rawPositions.reduce((sum, p) => {
    return sum + (p.current_value || 0);
  }, 0);

  const portfolioPositions = rawPositions.map((p) => {
    return {
      symbol: p.symbol,
      weight: totalValue > 0 ? ((p.current_value || 0) / totalValue) : 0,
    };
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      const demoSession = localStorage.getItem(DEMO_SESSION_KEY) === "true";
      const storedProMode = localStorage.getItem(DEMO_PRO_MODE_KEY);

      if (demoSession && !token) {
        setAppView("app");

        if (storedProMode !== null) {
          setIsProUser(storedProMode === "true");
        }

        setBootLoading(false);
        return;
      }

      if (!token) {
        setAppView("landing");
        setBootLoading(false);
        return;
      }

      try {
        const user = await getCurrentUser();
        setAppView("app");

        if (storedProMode !== null) {
          setIsProUser(storedProMode === "true");
        } else {
          setIsProUser(Boolean(user?.is_pro));
        }
      } catch (error) {
        console.error("Auth bootstrap failed:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem(DEMO_SESSION_KEY);
        localStorage.removeItem(DEMO_PRO_MODE_KEY);
        setAppView("landing");
      } finally {
        setBootLoading(false);
      }
    };

    checkAuth();
  }, []);

  useEffect(() => {
    const handleForcedLogout = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem(DEMO_SESSION_KEY);
      localStorage.removeItem(DEMO_PRO_MODE_KEY);

      setAppView("landing");
      setActivePage("dashboard");
      setSelectedSymbol(DEFAULT_SYMBOL);
      setIsProUser(false);
      setPageLoading(false);
    };

    window.addEventListener("finpulse:logout", handleForcedLogout);

    return () => {
      window.removeEventListener("finpulse:logout", handleForcedLogout);
    };
  }, []);

  const navigateToPage = (pageKey) => {
    if (!pageKey || pageKey === activePage) return;

    setPageLoading(true);
    setActivePage(pageKey);

    requestAnimationFrame(() => {
      setPageLoading(false);
    });
  };

  const handleLoginSuccess = () => {
    localStorage.removeItem(DEMO_SESSION_KEY);
    setAppView("app");

    const storedProMode = localStorage.getItem(DEMO_PRO_MODE_KEY);
    if (storedProMode !== null) {
      setIsProUser(storedProMode === "true");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem(DEMO_SESSION_KEY);
    localStorage.removeItem(DEMO_PRO_MODE_KEY);

    setAppView("landing");
    setActivePage("dashboard");
    setSelectedSymbol(DEFAULT_SYMBOL);
    setIsProUser(false);
    setPageLoading(false);
  };

  const handleToggleProMode = () => {
    setIsProUser((prev) => {
      const next = !prev;
      localStorage.setItem(DEMO_PRO_MODE_KEY, String(next));
      return next;
    });
  };

  const handleThemeChange = (nextTheme) => {
    setTheme(nextTheme === "light" ? "light" : "dark");
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleGetStarted = () => {
    setAppView("login");
  };

  const handleViewDemo = () => {
    localStorage.setItem(DEMO_SESSION_KEY, "true");
    setAppView("app");
    setActivePage("dashboard");
  };

  const sharedLayoutProps = useMemo(
    () => ({
      selectedSymbol,
      setSelectedSymbol,
      activePage,
      setActivePage: navigateToPage,
      onLogout: handleLogout,
      onToggleProMode: handleToggleProMode,
      isProUser,
      theme,
      onThemeChange: handleThemeChange,
      onToggleTheme: handleToggleTheme,
    }),
    [selectedSymbol, activePage, isProUser, theme]
  );

  const pageComponent = useMemo(() => {
    switch (activePage) {
      case "portfolio":
        return (
          <Portfolio
            selectedSymbol={selectedSymbol}
            isProUser={isProUser}
            onToggleProMode={handleToggleProMode}
            setSelectedSymbol={setSelectedSymbol}
            setActivePage={navigateToPage}
            portfolioPositions={portfolioPositions}
          />
        );

      case "compare":
        return (
          <ComparePage
            selectedSymbol={selectedSymbol}
            isProUser={isProUser}
            onToggleProMode={handleToggleProMode}
          />
        );

      case "watchlist":
        return (
          <WatchlistPage
            selectedSymbol={selectedSymbol}
            setSelectedSymbol={setSelectedSymbol}
            setActivePage={navigateToPage}
            isProUser={isProUser}
            onToggleProMode={handleToggleProMode}
          />
        );

      case "dashboard":
      default:
        return (
          <Dashboard
            selectedSymbol={selectedSymbol}
            isProUser={isProUser}
            onToggleProMode={handleToggleProMode}
          />
        );
    }
  }, [
    activePage,
    selectedSymbol,
    isProUser,
    portfolioPositions,
  ]);

  if (bootLoading) {
    return <AuthLoadingScreen message="Entering FinPulse Nexus..." />;
  }

  if (appView === "landing") {
    return (
      <LandingPage
        onGetStarted={handleGetStarted}
        onViewDemo={handleViewDemo}
      />
    );
  }

  if (appView === "login") {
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