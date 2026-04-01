// WatchlistHeader.jsx
function WatchlistHeader({ count = 0 }) {
  return (
    <section
      className="section-card watchlist-hero-card"
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 28,
        border: "1px solid rgba(96,165,250,0.14)",
        background:
          "linear-gradient(135deg, rgba(2,6,23,0.98), rgba(6,22,48,0.96) 55%, rgba(11,37,78,0.94))",
        boxShadow:
          "0 26px 70px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.04)",
        padding: 28,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 12% 18%, rgba(249,115,22,0.18), transparent 24%), radial-gradient(circle at 88% 12%, rgba(59,130,246,0.22), transparent 28%)",
        }}
      />

      <div
        className="watchlist-hero-content"
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 24,
          flexWrap: "wrap",
        }}
      >
        <div className="watchlist-hero-copy" style={{ minWidth: 0 }}>
          <p
            className="section-kicker"
            style={{
              margin: 0,
              color: "#7dd3fc",
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            Market Radar
          </p>

          <h2
            className="watchlist-hero-title"
            style={{
              margin: "10px 0 0",
              color: "#f8fafc",
              fontSize: 40,
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1,
            }}
          >
            Watchlist
          </h2>

          <p
            className="watchlist-hero-subtext"
            style={{
              margin: "14px 0 0",
              color: "rgba(226,232,240,0.84)",
              fontSize: 18,
              lineHeight: 1.7,
              maxWidth: 860,
            }}
          >
            Track high-conviction names, monitor price movement in real time,
            and jump straight into deeper stock research when opportunity appears.
          </p>
        </div>

        <div
          className="watchlist-hero-stat"
          style={{
            minWidth: 180,
            padding: "18px 20px",
            borderRadius: 22,
            background: "rgba(15,23,42,0.48)",
            border: "1px solid rgba(148,163,184,0.1)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.03)",
          }}
        >
          <div
            className="watchlist-hero-stat-value"
            style={{
              color: "#f8fafc",
              fontSize: 40,
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1,
            }}
          >
            {count}
          </div>
          <div
            className="watchlist-hero-stat-label"
            style={{
              marginTop: 8,
              color: "rgba(203,213,225,0.8)",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            {count === 1 ? "Stock tracked" : "Stocks tracked"}
          </div>
        </div>
      </div>
    </section>
  );
}

export default WatchlistHeader;