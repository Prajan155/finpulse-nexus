import { useEffect, useRef, useState } from "react";
import TickerSearch from "../watchlist/TickerSearch";

function getIndianMarketStatus() {
  const now = new Date();

  const indiaTime = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const weekday = indiaTime.find((part) => part.type === "weekday")?.value;
  const hour = Number(indiaTime.find((part) => part.type === "hour")?.value);
  const minute = Number(indiaTime.find((part) => part.type === "minute")?.value);

  const totalMinutes = hour * 60 + minute;
  const isWeekday = weekday !== "Sat" && weekday !== "Sun";

  const marketOpen = 9 * 60 + 15;
  const marketClose = 15 * 60 + 30;

  return isWeekday && totalMinutes >= marketOpen && totalMinutes <= marketClose
    ? "live"
    : "closed";
}

function getCurrentTimeWithSeconds() {
  return new Date().toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function getInitials(name) {
  if (!name) return "U";

  const parts = name.trim().split(" ").filter(Boolean);

  if (parts.length === 1) {
    return parts[0][0].toUpperCase();
  }

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function Topbar({ selectedSymbol, setSelectedSymbol, onLogout }) {
  const [marketStatus, setMarketStatus] = useState(getIndianMarketStatus());
  const [showMenu, setShowMenu] = useState(false);
  const [time, setTime] = useState(getCurrentTimeWithSeconds());
  const menuRef = useRef(null);

  const rawUser = localStorage.getItem("user");
  let storedUser = null;

  try {
    storedUser = rawUser ? JSON.parse(rawUser) : null;
  } catch {
    storedUser = null;
  }

  const userName = storedUser?.full_name || "User";
  const userEmail = storedUser?.email || "";
  const userInitials = getInitials(userName);

  useEffect(() => {
    const interval = setInterval(() => {
      setMarketStatus(getIndianMarketStatus());
      setTime(getCurrentTimeWithSeconds());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    window.addEventListener("mousedown", handleClickOutside);
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setShowMenu(false);

    if (typeof onLogout === "function") {
      onLogout();
      return;
    }

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.reload();
  };

  return (
    <header className="topbar premium-topbar">
      <div className="topbar-left">
        <div className={`premium-market-status ${marketStatus}`}>
          <span className="status-dot" />
          <div className="market-status-copy">
            <span className="status-label">Indian Market</span>
            <span className="status-text">
              {marketStatus === "live" ? "Live Now" : "Closed"}
            </span>
          </div>
        </div>
      </div>

      <div className="topbar-center">
        <div className="premium-symbol-badge">
          <span className="symbol-badge-label">Tracking</span>
          <span className="symbol-badge-value">{selectedSymbol}</span>
        </div>
      </div>

      <div className="topbar-right premium-topbar-right" ref={menuRef}>
        <div className="premium-search-shell">
          <TickerSearch
            selectedSymbol={selectedSymbol}
            setSelectedSymbol={setSelectedSymbol}
          />
        </div>

        <button
          type="button"
          onClick={() => setShowMenu((prev) => !prev)}
          className="premium-user-trigger"
          aria-label="Open profile menu"
          aria-expanded={showMenu}
        >
          <div className="premium-clock-pill">
            <span className="user-clock-icon">◷</span>
            <span>{time}</span>
          </div>

          <div className="premium-user-avatar">{userInitials}</div>

          <div className="user-profile-text">
            <span className="user-profile-name">{userName}</span>
            <span className="user-profile-email">{userEmail}</span>
          </div>

          <span
            className={`user-chevron ${showMenu ? "open" : ""}`}
            aria-hidden="true"
          >
            <svg viewBox="0 0 20 20" fill="none">
              <path
                d="M6 8l4 4 4-4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </button>

        {showMenu && (
          <div className="premium-user-dropdown">
            <div className="premium-user-dropdown-head">
              <span className="premium-user-dropdown-kicker">Signed in as</span>
              <strong>{userName}</strong>
              {userEmail ? <span>{userEmail}</span> : null}
            </div>

            <div className="user-dropdown-divider" />

            <button type="button" className="user-dropdown-item">
              Profile
            </button>
            <button type="button" className="user-dropdown-item">
              Theme
            </button>
            <button type="button" className="user-dropdown-item">
              Settings
            </button>

            <div className="user-dropdown-divider" />

            <button
              type="button"
              onClick={handleLogout}
              className="user-dropdown-item logout"
            >
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Topbar;