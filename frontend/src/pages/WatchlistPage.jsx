// WatchlistPage.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import useWatchlist from "../hooks/useWatchlist";
import usePortfolioOverview from "../hooks/usePortfolioOverview";
import { getPortfolioHoldings } from "../services/portfolioService";

import WatchlistHeader from "../components/watchlist/WatchlistHeader";
import AddToWatchlistForm from "../components/watchlist/AddToWatchlistForm";
import WatchlistGrid from "../components/watchlist/WatchlistGrid";
import WatchlistEmptyState from "../components/watchlist/WatchlistEmptyState";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorMessage from "../components/common/ErrorMessage";
import FirePulsePanel from "../components/fireboy/FireboyPanel";

import { getQuote, getRecommendation, getCorrelation } from "../api/stocks";

function safeNumber(value, fallback = null) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeSymbol(value) {
  return String(value || "").toUpperCase().trim();
}

function extractCorrelationRows(payload) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.rows)) return payload.rows;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.matrix)) return payload.matrix;
  if (Array.isArray(payload?.correlations)) return payload.correlations;
  return [];
}

function buildCorrelationLookup(payload) {
  const rows = extractCorrelationRows(payload);
  const lookup = {};

  rows.forEach((entry) => {
    const symbol =
      normalizeSymbol(entry?.symbol) ||
      normalizeSymbol(entry?.ticker) ||
      normalizeSymbol(entry?.name);

    if (!symbol) return;

    const peers = entry?.values || entry?.correlations || entry?.pairs || {};
    const normalizedPeers = {};

    Object.entries(peers || {}).forEach(([peer, value]) => {
      const parsed = safeNumber(value);
      if (parsed !== null) {
        normalizedPeers[normalizeSymbol(peer)] = parsed;
      }
    });

    lookup[symbol] = normalizedPeers;
  });

  if (Object.keys(lookup).length > 0) {
    return lookup;
  }

  if (payload && typeof payload === "object") {
    const fallback = {};

    Object.entries(payload).forEach(([symbol, values]) => {
      if (!values || typeof values !== "object" || Array.isArray(values)) return;

      const normalizedSymbol = normalizeSymbol(symbol);
      const normalizedPeers = {};

      Object.entries(values).forEach(([peer, value]) => {
        const parsed = safeNumber(value);
        if (parsed !== null) {
          normalizedPeers[normalizeSymbol(peer)] = parsed;
        }
      });

      if (normalizedSymbol) {
        fallback[normalizedSymbol] = normalizedPeers;
      }
    });

    return fallback;
  }

  return {};
}

function getHighestPortfolioCorrelation(symbol, portfolioSymbols, correlationLookup) {
  const symbolKey = normalizeSymbol(symbol);
  const peerMap = correlationLookup?.[symbolKey] || {};
  let highest = null;

  portfolioSymbols.forEach((portfolioSymbol) => {
    const peerKey = normalizeSymbol(portfolioSymbol);
    const direct = safeNumber(peerMap?.[peerKey]);
    const reverse = safeNumber(correlationLookup?.[peerKey]?.[symbolKey]);
    const value = direct ?? reverse;

    if (value === null) return;
    if (highest === null || Math.abs(value) > Math.abs(highest)) {
      highest = value;
    }
  });

  return highest;
}

function getBasePortfolioTag(item, portfolioSet) {
  if (portfolioSet.has(item.symbol)) return "overlap";
  if (safeNumber(item?.score, 0) < 4.5) return "risk_add";
  if (String(item?.recommendation || "").toUpperCase().includes("BUY")) {
    return "diversifier";
  }
  return "neutral";
}

function applyAdvancedPortfolioTag(item, highestCorrelation) {
  if (item.portfolioTag === "overlap") return "overlap";
  if (highestCorrelation !== null && highestCorrelation >= 0.8) return "overlap";
  if (item.portfolioTag === "risk_add") return "risk_add";
  if (highestCorrelation !== null && highestCorrelation <= 0.35) return "diversifier";
  return item.portfolioTag;
}

function buildAdvancedIntelligence(items, portfolioPositions, correlationLookup) {
  const portfolioSymbols = portfolioPositions.map((position) =>
    normalizeSymbol(position.symbol)
  );

  return items.map((item) => {
    const baseScore = safeNumber(item?.score, 5);
    const highestCorrelation = getHighestPortfolioCorrelation(
      item.symbol,
      portfolioSymbols,
      correlationLookup
    );

    let fitScore = baseScore;

    if (item.portfolioTag === "overlap") fitScore -= 2.5;
    if (item.portfolioTag === "diversifier") fitScore += 1.5;
    if (item.portfolioTag === "risk_add") fitScore -= 2;

    if (highestCorrelation !== null) {
      if (highestCorrelation >= 0.8) fitScore -= 1.5;
      else if (highestCorrelation <= 0.35) fitScore += 1.2;
    }

    const positiveMove = safeNumber(item?.changePercent, 0);
    if (positiveMove > 0) {
      fitScore += Math.min(positiveMove * 0.2, 0.8);
    }

    fitScore = Math.max(0, Math.min(10, fitScore));

    return {
      ...item,
      highestCorrelation,
      lowCorrelationCandidate:
        highestCorrelation !== null && highestCorrelation <= 0.35,
      highCorrelation:
        highestCorrelation !== null && highestCorrelation >= 0.8,
      fitScore,
      portfolioTag: applyAdvancedPortfolioTag(item, highestCorrelation),
    };
  });
}

function buildSummary(items) {
  let diversifiers = 0;
  let overlaps = 0;
  let riskAdds = 0;

  items.forEach((item) => {
    if (item.portfolioTag === "diversifier") diversifiers += 1;
    else if (item.portfolioTag === "overlap") overlaps += 1;
    else if (item.portfolioTag === "risk_add") riskAdds += 1;
  });

  const sortedByFit = [...items].sort(
    (a, b) => safeNumber(b?.fitScore, 0) - safeNumber(a?.fitScore, 0)
  );

  const bestDiversifier = sortedByFit.find(
    (item) => item.portfolioTag === "diversifier"
  );
  const overlapRisk = sortedByFit.find((item) => item.portfolioTag === "overlap");
  const strongAdd = sortedByFit[0];
  const avoid = [...items]
    .filter((item) => safeNumber(item?.fitScore, 10) < 3.5)
    .sort((a, b) => safeNumber(a?.fitScore, 10) - safeNumber(b?.fitScore, 10))[0];

  return {
    diversifiers,
    overlaps,
    riskAdds,
    bestFit: strongAdd?.symbol || "",
    bestDiversifier: bestDiversifier?.symbol || "",
    overlapRisk: overlapRisk?.symbol || "",
    strongAdd: strongAdd?.symbol || "",
    avoid: avoid?.symbol || "",
  };
}

function WatchlistPage({ setSelectedSymbol, setActivePage }) {
  const {
    data = [],
    loading,
    error,
    addSymbol,
    removeSymbol,
  } = useWatchlist();

  const [portfolioPositions, setPortfolioPositions] = useState([]);
  const [enrichedItems, setEnrichedItems] = useState([]);
  const [finalItems, setFinalItems] = useState([]);
  const [enriching, setEnriching] = useState(false);

  useEffect(() => {
    async function loadPortfolio() {
      try {
        const holdings = await getPortfolioHoldings();

        const normalized = (holdings || [])
          .map((holding) => ({
            symbol: normalizeSymbol(holding.symbol),
            quantity: safeNumber(holding.quantity ?? holding.shares, 0),
            average_price: safeNumber(
              holding.average_price ?? holding.avg_buy_price,
              0
            ),
          }))
          .filter((holding) => holding.symbol && holding.quantity > 0);

        setPortfolioPositions(normalized);
      } catch (err) {
        console.error("Portfolio load failed:", err);
      }
    }

    loadPortfolio();
  }, []);

  usePortfolioOverview(portfolioPositions);

  const enrichData = useCallback(async (watchlistItems) => {
    if (!Array.isArray(watchlistItems) || watchlistItems.length === 0) {
      setEnrichedItems([]);
      return;
    }

    setEnriching(true);

    try {
      const results = await Promise.all(
        watchlistItems.map(async (item) => {
          try {
            const [quote, rec] = await Promise.all([
              getQuote(item.symbol),
              getRecommendation(item.symbol),
            ]);

            return {
              ...item,
              symbol: normalizeSymbol(item.symbol),
              name:
                quote?.name ||
                quote?.companyName ||
                quote?.longName ||
                "",
              price:
                quote?.price ?? null,
              change:
                quote?.change ?? null,
              changePercent:
                quote?.changePercent ?? null,
              recommendation:
                rec?.label ||
                rec?.recommendation ||
                "WATCH",
              score:
                rec?.score ??
                rec?.composite_score ??
                rec?.rating_score ??
                null,
            };
          } catch {
            return {
              ...item,
              symbol: normalizeSymbol(item.symbol),
            };
          }
        })
      );

      setEnrichedItems(results);
    } finally {
      setEnriching(false);
    }
  }, []);

  useEffect(() => {
    enrichData(data);
  }, [data, enrichData]);

  useEffect(() => {
    if (!data.length) return;

    const interval = setInterval(() => {
      enrichData(data);
    }, 15000);

    return () => clearInterval(interval);
  }, [data, enrichData]);

  useEffect(() => {
    async function processAdvancedItems() {
      if (!enrichedItems.length) {
        setFinalItems([]);
        return;
      }

      const portfolioSet = new Set(
        portfolioPositions.map((position) => normalizeSymbol(position.symbol))
      );

      const baseItems = enrichedItems.map((item) => ({
        ...item,
        portfolioTag: getBasePortfolioTag(item, portfolioSet),
      }));

      let correlationLookup = {};

      try {
        const correlationSymbols = [
          ...new Set([
            ...portfolioPositions.map((position) =>
              normalizeSymbol(position.symbol)
            ),
            ...baseItems.map((item) => normalizeSymbol(item.symbol)),
          ]),
        ];

        if (correlationSymbols.length >= 2) {
          const response = await getCorrelation(correlationSymbols);
          correlationLookup = buildCorrelationLookup(response);
        }
      } catch (err) {
        console.error("Correlation fetch failed:", err);
      }

      const advancedItems = buildAdvancedIntelligence(
        baseItems,
        portfolioPositions,
        correlationLookup
      );

      setFinalItems(advancedItems);
    }

    processAdvancedItems();
  }, [enrichedItems, portfolioPositions]);

  const intelligenceSummary = useMemo(
    () => buildSummary(finalItems),
    [finalItems]
  );

  return (
    <div className="watchlist-page premium-watchlist-page">
      <section
        className="page-header premium-page-header"
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 30,
          border: "1px solid rgba(96,165,250,0.14)",
          background:
            "linear-gradient(135deg, rgba(2,6,23,0.98), rgba(6,22,48,0.96) 55%, rgba(11,37,78,0.94))",
          boxShadow:
            "0 28px 80px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.04)",
          padding: 30,
          marginBottom: 20,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "radial-gradient(circle at 14% 18%, rgba(249,115,22,0.18), transparent 24%), radial-gradient(circle at 88% 12%, rgba(59,130,246,0.22), transparent 28%)",
          }}
        />

        <div style={{ position: "relative", zIndex: 1 }}>
          <p
            className="dashboard-kicker"
            style={{
              margin: 0,
              color: "#7dd3fc",
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
            }}
          >
            Watchlist Intelligence
          </p>

          <h1
            className="page-title"
            style={{
              margin: "10px 0 0",
              color: "#f8fafc",
              fontSize: 48,
              fontWeight: 800,
              letterSpacing: "-0.05em",
              lineHeight: 1,
            }}
          >
            Your Watchlist
          </h1>

          <p
            className="page-subtitle"
            style={{
              margin: "14px 0 0",
              color: "rgba(226,232,240,0.82)",
              fontSize: 18,
              lineHeight: 1.7,
              maxWidth: 920,
            }}
          >
            Portfolio-aware tracking, diversification signals, and AI-ranked ideas
          </p>
        </div>
      </section>

      <section
        className="watchlist-page-stack"
        style={{
          display: "grid",
          gap: 20,
        }}
      >
        <WatchlistHeader count={data.length} />
        <AddToWatchlistForm onAdd={addSymbol} />

        {(loading || enriching) && (
          <div
            className="watchlist-loading-shell"
            style={{
              padding: 28,
              borderRadius: 24,
              border: "1px solid rgba(148,163,184,0.12)",
              background:
                "linear-gradient(135deg, rgba(2,6,23,0.92), rgba(15,23,42,0.92))",
              boxShadow: "0 22px 50px rgba(0,0,0,0.2)",
            }}
          >
            <LoadingSpinner text="Loading watchlist..." />
          </div>
        )}

        {error ? <ErrorMessage message={error} /> : null}

        {!loading && data.length === 0 ? <WatchlistEmptyState /> : null}

        {!loading && data.length > 0 ? (
          <>
            <div
              style={{
                borderRadius: 30,
                overflow: "hidden",
                boxShadow: "0 26px 70px rgba(0,0,0,0.22)",
              }}
            >
              <FirePulsePanel
                title="FirePulse Decision Engine"
                subtitle="Portfolio-aware watchlist intelligence"
                summary={{
                  best: intelligenceSummary.bestDiversifier,
                  risk: intelligenceSummary.overlapRisk,
                  top: intelligenceSummary.strongAdd,
                  avoid: intelligenceSummary.avoid,
                }}
              />
            </div>

            <WatchlistGrid
              items={finalItems}
              intelligenceSummary={intelligenceSummary}
              onRemove={removeSymbol}
              setSelectedSymbol={setSelectedSymbol}
              setActivePage={setActivePage}
            />
          </>
        ) : null}
      </section>
    </div>
  );
}

export default WatchlistPage;