// WatchlistEmptyState.jsx
import { Bookmark, Flame, Sparkles, Radar, TrendingUp } from "lucide-react";

function WatchlistEmptyState() {
  return (
    <section
      className="section-card watchlist-empty-state premium-empty-state"
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 28,
        border: "1px solid rgba(96,165,250,0.14)",
        background:
          "linear-gradient(135deg, rgba(2,6,23,0.98), rgba(5,18,38,0.96) 55%, rgba(10,35,70,0.94))",
        boxShadow:
          "0 26px 70px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.04)",
        padding: 32,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 14% 18%, rgba(249,115,22,0.18), transparent 24%), radial-gradient(circle at 88% 10%, rgba(59,130,246,0.18), transparent 30%)",
        }}
      />

      <div style={{ position: "relative", zIndex: 1 }}>
        <div
          className="watchlist-empty-fireboy"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
            marginBottom: 22,
          }}
        >
          <div
            className="watchlist-empty-icon"
            style={{
              width: 68,
              height: 68,
              borderRadius: 22,
              display: "grid",
              placeItems: "center",
              color: "#fff",
              background:
                "linear-gradient(135deg, rgba(34,197,94,0.95), rgba(59,130,246,0.92))",
              boxShadow:
                "0 18px 36px rgba(59,130,246,0.18), 0 12px 24px rgba(34,197,94,0.12)",
            }}
          >
            <Bookmark size={28} />
          </div>

          <div
            className="watchlist-empty-fire"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 14px",
              borderRadius: 999,
              background: "rgba(249,115,22,0.1)",
              border: "1px solid rgba(249,115,22,0.16)",
              color: "#fdba74",
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}
          >
            <Flame size={16} />
            <span>FirePulse Insight</span>
          </div>
        </div>

        <h3
          style={{
            margin: 0,
            color: "#f8fafc",
            fontSize: 34,
            fontWeight: 800,
            letterSpacing: "-0.03em",
          }}
        >
          Your watchlist is empty
        </h3>

        <p
          className="section-subtext"
          style={{
            margin: "14px 0 0",
            color: "rgba(226,232,240,0.82)",
            fontSize: 17,
            lineHeight: 1.7,
            maxWidth: 760,
          }}
        >
          Add a stock symbol to start tracking opportunities, momentum shifts,
          and AI-powered setups.
        </p>

        <div
          className="watchlist-empty-highlights"
          style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            marginTop: 24,
          }}
        >
          <div
            className="watchlist-empty-chip"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 14px",
              borderRadius: 999,
              background: "rgba(59,130,246,0.1)",
              border: "1px solid rgba(59,130,246,0.16)",
              color: "#dbeafe",
              fontWeight: 700,
            }}
          >
            <Sparkles size={14} />
            <span>Top opportunities</span>
          </div>

          <div
            className="watchlist-empty-chip"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 14px",
              borderRadius: 999,
              background: "rgba(34,197,94,0.1)",
              border: "1px solid rgba(34,197,94,0.16)",
              color: "#bbf7d0",
              fontWeight: 700,
            }}
          >
            <TrendingUp size={14} />
            <span>Today movers</span>
          </div>

          <div
            className="watchlist-empty-chip"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 14px",
              borderRadius: 999,
              background: "rgba(249,115,22,0.1)",
              border: "1px solid rgba(249,115,22,0.16)",
              color: "#fdba74",
              fontWeight: 700,
            }}
          >
            <Radar size={14} />
            <span>FirePulse insights</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default WatchlistEmptyState;