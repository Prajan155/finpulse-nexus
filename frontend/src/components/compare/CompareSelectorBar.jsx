import { useState } from "react";

const RANGE_OPTIONS = ["1mo", "3mo", "6mo", "1y", "2y", "5y"];

function CompareSelectorBar({ symbols, setSymbols, range, setRange }) {
  const [inputValue, setInputValue] = useState("");

  function addSymbol() {
    const value = inputValue.trim().toUpperCase();
    if (!value) return;
    if (symbols.includes(value)) {
      setInputValue("");
      return;
    }
    if (symbols.length >= 4) return;

    setSymbols([...symbols, value]);
    setInputValue("");
  }

  function removeSymbol(symbol) {
    setSymbols(symbols.filter((item) => item !== symbol));
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      addSymbol();
    }
  }

  return (
    <section className="section-card compare-selector-bar premium-selector-bar premium-compare-selector-bar">
      <div className="compare-selector-layout">
        <div className="compare-selector-main">
          <div className="compare-selector-intro">
            <p className="section-kicker">Build Comparison Basket</p>
            <h3>Compare up to 4 stocks</h3>
            <p>
              Add symbols, choose a time range, and let FirePulse highlight
              relative strength, stability, and diversification.
            </p>
          </div>

          <div className="compare-chip-list premium-chip-list">
            {symbols.map((symbol) => (
              <div key={symbol} className="compare-chip premium-chip compact-chip">
                <span>{symbol}</span>
                <button type="button" onClick={() => removeSymbol(symbol)}>
                  ×
                </button>
              </div>
            ))}
          </div>

          <div className="compare-input-row premium-input-row">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Add stock (e.g. HDFCBANK.NS)"
              className="compare-input premium-input"
            />
            <button type="button" className="primary-btn premium-add-btn" onClick={addSymbol}>
              + Add
            </button>
          </div>

          <div className="compare-helper-text">
            Max 4 stocks • Press Enter to add
          </div>
        </div>

        <div className="compare-selector-side">
          <div className="compare-range-card">
            <label className="compare-range-label">Time Range</label>
            <div className="range-pill-group">
              {RANGE_OPTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`range-pill ${range === item ? "active" : ""}`}
                  onClick={() => setRange(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CompareSelectorBar;