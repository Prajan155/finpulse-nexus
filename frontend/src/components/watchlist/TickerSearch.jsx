// TickerSearch.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import useSymbolSearch from "../../hooks/useSymbolSearch";

function normalizeSymbolResult(item) {
  return {
    symbol:
      item.symbol ||
      item.ticker ||
      item.code ||
      item.instrument ||
      "UNKNOWN",
    name:
      item.name ||
      item.company_name ||
      item.shortname ||
      item.longname ||
      "Unknown Company",
  };
}

function TickerSearch({ selectedSymbol, setSelectedSymbol }) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  const { results, loading, error } = useSymbolSearch(query);

  const normalizedResults = useMemo(() => {
    return results.map(normalizeSymbolResult);
  }, [results]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelect = (symbol) => {
    setSelectedSymbol(symbol);
    setQuery("");
    setIsOpen(false);
  };

  return (
    <div className="ticker-search" ref={wrapperRef} style={{ position: "relative" }}>
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Search
          size={16}
          style={{
            position: "absolute",
            left: 16,
            color: "rgba(148,163,184,0.9)",
            pointerEvents: "none",
          }}
        />

        <input
          type="text"
          className="topbar-search"
          placeholder="Search ticker or company..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          style={{
            width: "100%",
            height: 50,
            borderRadius: 16,
            border: "1px solid rgba(148,163,184,0.14)",
            background:
              "linear-gradient(180deg, rgba(2,6,23,0.92), rgba(15,23,42,0.92))",
            color: "#f8fafc",
            padding: "0 16px 0 44px",
            fontSize: 15,
            outline: "none",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.02)",
          }}
        />
      </div>

      {isOpen && (
        <div
          className="ticker-dropdown"
          style={{
            position: "absolute",
            top: "calc(100% + 10px)",
            left: 0,
            right: 0,
            zIndex: 40,
            borderRadius: 18,
            overflow: "hidden",
            border: "1px solid rgba(96,165,250,0.16)",
            background:
              "linear-gradient(180deg, rgba(2,6,23,0.98), rgba(7,19,38,0.98))",
            boxShadow: "0 24px 60px rgba(0,0,0,0.42)",
            backdropFilter: "blur(18px)",
          }}
        >
          {loading && (
            <div
              className="ticker-empty"
              style={{
                padding: 16,
                color: "#cbd5e1",
                fontWeight: 600,
              }}
            >
              Searching...
            </div>
          )}

          {!loading && error && (
            <div
              className="ticker-empty"
              style={{
                padding: 16,
                color: "#fca5a5",
                fontWeight: 600,
              }}
            >
              Search failed
            </div>
          )}

          {!loading && !error && query.trim() && normalizedResults.length === 0 && (
            <div
              className="ticker-empty"
              style={{
                padding: 16,
                color: "#cbd5e1",
                fontWeight: 600,
              }}
            >
              No matching tickers found
            </div>
          )}

          {!loading &&
            !error &&
            normalizedResults.map((ticker) => (
              <button
                key={ticker.symbol}
                className={`ticker-option ${
                  selectedSymbol === ticker.symbol ? "active" : ""
                }`}
                onClick={() => handleSelect(ticker.symbol)}
                style={{
                  width: "100%",
                  border: "none",
                  borderBottom: "1px solid rgba(148,163,184,0.08)",
                  background:
                    selectedSymbol === ticker.symbol
                      ? "linear-gradient(90deg, rgba(37,99,235,0.16), rgba(249,115,22,0.08))"
                      : "transparent",
                  color: "#f8fafc",
                  textAlign: "left",
                  padding: "14px 16px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 14,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    className="ticker-symbol"
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#f8fafc",
                    }}
                  >
                    {ticker.symbol}
                  </div>
                  <div
                    className="ticker-name"
                    style={{
                      marginTop: 4,
                      fontSize: 13,
                      color: "rgba(203,213,225,0.78)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {ticker.name}
                  </div>
                </div>

                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "7px 10px",
                    borderRadius: 999,
                    background: "rgba(59,130,246,0.1)",
                    border: "1px solid rgba(59,130,246,0.16)",
                    color: "#93c5fd",
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    flexShrink: 0,
                  }}
                >
                  <Sparkles size={12} />
                  Select
                </div>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

export default TickerSearch;