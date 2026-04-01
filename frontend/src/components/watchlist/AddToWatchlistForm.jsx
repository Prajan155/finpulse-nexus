// AddToWatchlistForm.jsx
import { useState } from "react";
import { Plus, Activity, Sparkles } from "lucide-react";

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
    <section
      className="section-card watchlist-add-premium-card"
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 24,
        border: "1px solid rgba(96, 165, 250, 0.14)",
        background:
          "linear-gradient(135deg, rgba(3, 10, 26, 0.96), rgba(6, 22, 48, 0.98) 55%, rgba(11, 37, 78, 0.96))",
        boxShadow:
          "0 22px 60px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.04)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 14% 18%, rgba(249, 115, 22, 0.16), transparent 24%), radial-gradient(circle at 88% 14%, rgba(59, 130, 246, 0.18), transparent 30%), linear-gradient(90deg, transparent, rgba(255,255,255,0.02), transparent)",
        }}
      />

      <div
        className="watchlist-add-premium-shell"
        style={{
          position: "relative",
          zIndex: 1,
          display: "grid",
          gridTemplateColumns: "1.15fr 1fr",
          gap: 24,
          alignItems: "center",
          padding: 28,
        }}
      >
        <div className="watchlist-add-premium-copy" style={{ minWidth: 0 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 18,
              padding: "8px 12px",
              borderRadius: 999,
              background: "rgba(148, 163, 184, 0.08)",
              border: "1px solid rgba(148, 163, 184, 0.12)",
              color: "#93c5fd",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}
          >
            <Sparkles size={14} />
            Add to radar
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 16,
            }}
          >
            <div
              className="watchlist-add-premium-icon"
              style={{
                width: 54,
                height: 54,
                borderRadius: 18,
                display: "grid",
                placeItems: "center",
                color: "#fff",
                background:
                  "linear-gradient(135deg, rgba(249,115,22,0.95), rgba(59,130,246,0.92))",
                boxShadow:
                  "0 18px 34px rgba(249,115,22,0.24), 0 10px 24px rgba(59,130,246,0.16)",
                flexShrink: 0,
              }}
            >
              <Activity size={20} />
            </div>

            <div>
              <p
                className="section-kicker"
                style={{
                  margin: "0 0 8px",
                  color: "#7dd3fc",
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                }}
              >
                Add Symbol
              </p>

              <h3
                className="watchlist-add-premium-title"
                style={{
                  margin: 0,
                  color: "#f8fafc",
                  fontSize: 30,
                  lineHeight: 1.05,
                  fontWeight: 800,
                }}
              >
                Build your monitor list
              </h3>

              <p
                className="watchlist-add-premium-subtext"
                style={{
                  margin: "12px 0 0",
                  color: "rgba(226,232,240,0.88)",
                  fontSize: 17,
                  lineHeight: 1.65,
                  maxWidth: 680,
                }}
              >
                Add NSE, BSE, or global symbols and keep them ready for quick
                review, comparison, and AI-assisted decision support.
              </p>
            </div>
          </div>
        </div>

        <form
          className="watchlist-add-premium-form"
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            padding: 18,
            borderRadius: 20,
            background: "rgba(15, 23, 42, 0.52)",
            border: "1px solid rgba(148, 163, 184, 0.12)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.03)",
          }}
        >
          <div
            className="watchlist-add-input-wrap"
            style={{ position: "relative" }}
          >
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              placeholder="Enter symbol (e.g. RELIANCE.NS)"
              className="watchlist-add-input premium-watchlist-input"
              style={{
                width: "100%",
                height: 58,
                borderRadius: 16,
                border: "1px solid rgba(148,163,184,0.16)",
                background:
                  "linear-gradient(180deg, rgba(2,6,23,0.92), rgba(15,23,42,0.9))",
                color: "#f8fafc",
                fontSize: 16,
                padding: "0 18px",
                outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>

          <button
            type="submit"
            className="watchlist-add-submit-btn"
            disabled={submitting}
            style={{
              height: 56,
              border: "none",
              borderRadius: 16,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              color: "#fff",
              fontSize: 15,
              fontWeight: 800,
              cursor: submitting ? "not-allowed" : "pointer",
              background: submitting
                ? "linear-gradient(135deg, rgba(71,85,105,0.9), rgba(51,65,85,0.9))"
                : "linear-gradient(135deg, #2563eb, #1d4ed8 45%, #f97316 130%)",
              boxShadow: submitting
                ? "none"
                : "0 18px 34px rgba(37,99,235,0.24), 0 10px 24px rgba(249,115,22,0.16)",
              transition: "transform 0.2s ease, box-shadow 0.2s ease",
            }}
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