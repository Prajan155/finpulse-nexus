import { useEffect, useMemo, useRef, useState } from "react";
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
    <div className="ticker-search" ref={wrapperRef}>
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
      />

      {isOpen && (
        <div className="ticker-dropdown">
          {loading && <div className="ticker-empty">Searching...</div>}

          {!loading && error && (
            <div className="ticker-empty">Search failed</div>
          )}

          {!loading && !error && query.trim() && normalizedResults.length === 0 && (
            <div className="ticker-empty">No matching tickers found</div>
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
              >
                <div className="ticker-symbol">{ticker.symbol}</div>
                <div className="ticker-name">{ticker.name}</div>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

export default TickerSearch;