import { useMemo, useState } from "react";

const RANGE_OPTIONS = [
  { value: "1mo", label: "1M" },
  { value: "3mo", label: "3M" },
  { value: "6mo", label: "6M" },
  { value: "1y", label: "1Y" },
  { value: "2y", label: "2Y" },
  { value: "5y", label: "5Y" },
];

function CompareSelectorBar({ symbols, setSymbols, range, setRange }) {
  const [inputValue, setInputValue] = useState("");

  const normalizedSymbols = useMemo(
    () =>
      symbols
        .map((s) => String(s || "").trim().toUpperCase())
        .filter(Boolean),
    [symbols]
  );

  function addSymbol() {
    const value = inputValue.trim().toUpperCase();
    if (!value) return;

    if (normalizedSymbols.includes(value)) {
      setInputValue("");
      return;
    }

    if (normalizedSymbols.length >= 4) return;

    if (!/[A-Z]/.test(value)) return;

    setSymbols([...normalizedSymbols, value]);
    setInputValue("");
  }

  function removeSymbol(symbol) {
    setSymbols(normalizedSymbols.filter((item) => item !== symbol));
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      addSymbol();
    }
  }

  return (
    <section className="section-card ultra-compare-selector-bar">
      <div className="ultra-compare-selector-layout">
        <div className="ultra-compare-selector-main">
          <div className="compare-selector-kicker-row">
            <p className="section-kicker">Build Comparison Basket</p>
            <span className="compare-selector-status-pill">
              {normalizedSymbols.length}/4 Selected
            </span>
          </div>

          <h3 className="ultra-title">Build Your Comparison Engine</h3>

          <p className="ultra-subtext">
            Add stocks, choose a time range, and let FirePulse surface relative
            strength, correlation, and conviction.
          </p>

          <div className="compare-chip-zone">
            {normalizedSymbols.length ? (
              <div className="ultra-chip-list">
                {normalizedSymbols.map((symbol) => (
                  <div key={symbol} className="ultra-chip">
                    <span className="chip-dot" />
                    <span className="chip-text">{symbol}</span>
                    <button type="button" onClick={() => removeSymbol(symbol)}>
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-chip-box">
                No stocks added yet. Start with HDFCBANK.NS or AAPL.
              </div>
            )}
          </div>

          <div className="ultra-input-row">
            <div className="input-shell">
              <span className="input-icon">⌕</span>
              <input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Add stock symbol (e.g. HDFCBANK.NS)"
                className="ultra-input"
              />
            </div>

            <button
              type="button"
              className="ultra-add-btn"
              onClick={addSymbol}
              disabled={normalizedSymbols.length >= 4}
            >
              + Add Stock
            </button>
          </div>

          <div className="helper-row">
            <span>Max 4 stocks • Press Enter</span>
            <span>{4 - normalizedSymbols.length} slots left</span>
          </div>
        </div>

        <div className="ultra-compare-selector-side">
          <div className="range-card">
            <div className="range-top">
              <div className="compare-title">Time Range</div>
              <div className="compare-subtitle"> Performance window</div>
            </div>

            <div className="range-grid">
              {RANGE_OPTIONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`range-pill ${range === item.value ? "active" : ""}`}
                  onClick={() => setRange(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="side-card">
            <div className="side-kicker">FirePulse Setup</div>

            <div className="side-metrics">
              <div>
                <span>Stocks: </span>
                <strong>{normalizedSymbols.length}</strong>
              </div>
              <div>
                <span>Range: </span>
                <strong>
                  {RANGE_OPTIONS.find((item) => item.value === range)?.label || range}
                </strong>
              </div>
            </div>

            <p>Best results come from comparing 2–4 stocks in the same sector.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CompareSelectorBar;