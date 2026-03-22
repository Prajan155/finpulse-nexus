import { Bookmark, Flame, Sparkles } from "lucide-react";

function WatchlistEmptyState() {
  return (
    <section className="section-card watchlist-empty-state premium-empty-state">
      <div className="watchlist-empty-fireboy">
        <div className="watchlist-empty-icon">
          <Bookmark size={26} />
        </div>

        <div className="watchlist-empty-fire">
          <Flame size={18} />
          <span>Fireboy Insight</span>
        </div>
      </div>

      <h3>Your watchlist is empty</h3>

      <p className="section-subtext">
        Add a stock symbol to start tracking opportunities, momentum shifts, and
        AI-powered setups.
      </p>

      <div className="watchlist-empty-highlights">
        <div className="watchlist-empty-chip">
          <Sparkles size={14} />
          <span>Top opportunities</span>
        </div>
        <div className="watchlist-empty-chip">
          <Sparkles size={14} />
          <span>Today movers</span>
        </div>
        <div className="watchlist-empty-chip">
          <Sparkles size={14} />
          <span>Fireboy insights</span>
        </div>
      </div>
    </section>
  );
}

export default WatchlistEmptyState;