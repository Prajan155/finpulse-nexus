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
  if (!name || typeof name !== "string") return "U";

  const parts = name.trim().split(" ").filter(Boolean);

  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function Topbar({
  selectedSymbol,
  setSelectedSymbol,
  onLogout,
  onToggleProMode,
  isProUser = false,
}) {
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

  const userName =
    storedUser?.full_name ||
    storedUser?.name ||
    storedUser?.username ||
    "User";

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

  return (
    <header className="topbar premium-topbar firepulse-topbar ultra-topbar">
      <div className="topbar-left ultra-topbar-left">
        <div className={`market-pill ultra-market-pill ${marketStatus}`}>
          <span className="pulse-dot" />
          <div className="ultra-market-copy">
            <span className="ultra-market-label">Market</span>
            <span className="ultra-market-value">
              {marketStatus === "live" ? "Live Now" : "Closed"}
            </span>
          </div>
        </div>
      </div>

      <div className="topbar-center ultra-topbar-center">
        <div className="symbol-badge ultra-symbol-badge">
          <span>Tracking</span>
          <strong>{selectedSymbol}</strong>
        </div>
      </div>

      <div className="topbar-right ultra-topbar-right" ref={menuRef}>
        <div className="search-box ultra-search-box">
          <TickerSearch
            selectedSymbol={selectedSymbol}
            setSelectedSymbol={setSelectedSymbol}
          />
        </div>

        <button
          className={`pro-toggle ultra-pro-toggle ${isProUser ? "active" : ""}`}
          onClick={onToggleProMode}
          type="button"
        >
          <span className="ultra-pro-label">Mode</span>
          <strong>{isProUser ? "PRO" : "FREE"}</strong>
        </button>

        <div className="clock-pill ultra-clock-pill">{time}</div>

        <button
          className="user-avatar ultra-user-avatar"
          onClick={() => setShowMenu((p) => !p)}
          type="button"
          aria-expanded={showMenu}
          aria-label="Open profile menu"
        >
          {userInitials}
        </button>

        {showMenu && (
          <div className="user-dropdown ultra-user-dropdown">
            <button type="button" onClick={onToggleProMode}>
              Switch Mode
            </button>
            <button type="button">Profile</button>
            <button type="button">Theme</button>
            <button type="button" onClick={onLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Topbar;