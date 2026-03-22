import { useState } from "react";

function WatchlistHeader({ count = 0 }) {
  return (
    <section className="section-card watchlist-hero-card">
      <div className="watchlist-hero-content">
        <div className="watchlist-hero-copy">
          <p className="section-kicker">Market Radar</p>
          <h2 className="watchlist-hero-title">Watchlist</h2>
          <p className="watchlist-hero-subtext">
            Track high-conviction names, monitor price movement in real time,
            and jump straight into deeper stock research when opportunity appears.
          </p>
        </div>

        <div className="watchlist-hero-stat">
          <span className="watchlist-hero-stat-value">{count}</span>
          <span className="watchlist-hero-stat-label">
            {count === 1 ? "Stock tracked" : "Stocks tracked"}
          </span>
        </div>
      </div>
    </section>
  );
}

export default WatchlistHeader;