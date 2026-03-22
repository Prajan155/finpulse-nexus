import { useState } from "react";
import { Plus, Activity } from "lucide-react";

function AddToWatchlistForm({ onAdd }) {
  const [symbol, setSymbol] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleaned = symbol.trim().toUpperCase();
    if (!cleaned) return;

    setSubmitting(true);

    try {
      const result = await onAdd(cleaned);
      if (result?.ok !== false) {
        setSymbol("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section-card watchlist-add-premium-card">
      <div className="watchlist-add-premium-shell">
        <div className="watchlist-add-premium-copy">
          <div className="watchlist-add-premium-icon">
            <Activity size={18} />
          </div>

          <div>
            <p className="section-kicker">Add Symbol</p>
            <h3 className="watchlist-add-premium-title">Build your monitor list</h3>
            <p className="watchlist-add-premium-subtext">
              Add NSE, BSE, or global symbols and keep them ready for quick review,
              comparison, and AI-assisted decision support.
            </p>
          </div>
        </div>

        <form className="watchlist-add-premium-form" onSubmit={handleSubmit}>
          <div className="watchlist-add-input-wrap">
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              placeholder="Enter symbol (e.g. RELIANCE.NS)"
              className="watchlist-add-input premium-watchlist-input"
            />
          </div>

          <button
            type="submit"
            className="watchlist-add-submit-btn"
            disabled={submitting}
          >
            <Plus size={16} />
            <span>{submitting ? "Adding..." : "Add to Watchlist"}</span>
          </button>
        </form>
      </div>
    </section>
  );
}

export default AddToWatchlistForm;