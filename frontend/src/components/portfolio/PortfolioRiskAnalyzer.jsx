import { useEffect, useMemo, useState } from "react";
import usePortfolioOverview from "../../hooks/usePortfolioOverview";
import useWatchlist from "../../hooks/useWatchlist";
import LoadingBar from "../common/LoadingBar";
import ErrorMessage from "../common/ErrorMessage";
import SectionCard from "../common/SectionCard";
import AppButton from "../common/AppButton";
import PortfolioHoldingsTable from "./PortfolioHoldingsTable";
import PortfolioPerformanceChart from "./PortfolioPerformanceChart";
import PortfolioAISummary from "./PortfolioAISummary";
import PortfolioRebalancePanel from "./PortfolioRebalancePanel";
import PortfolioPerformancePanel from "./PortfolioPerformancePanel";
import PortfolioAllocationChart from "./PortfolioAllocationChart";
import {
  getPortfolioHoldings,
  addPortfolioHolding,
  updatePortfolioHolding,
  deletePortfolioHolding,
} from "../../services/portfolioService";

function formatPercent(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "N/A";
  return `${num.toFixed(2)}%`;
}

function formatScore(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "N/A";
  return num.toFixed(2);
}

function createEmptyPosition() {
  return {
    id: null,
    symbol: "",
    shares: "",
    avg_buy_price: "",
    isSaving: false,
  };
}

function safeNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function getHoldingAction(item) {
  const weight = safeNumber(item?.weight);
  const returnPercent = safeNumber(item?.return_percent);
  const gainLoss = safeNumber(item?.gain_loss);

  if (weight >= 25) {
    return {
      label: "Trim",
      tone: "danger",
      text: "Position is becoming too dominant in the portfolio.",
    };
  }

  if (returnPercent >= 12 && weight >= 16) {
    return {
      label: "Lock Gains",
      tone: "warning",
      text: "Strong gains with meaningful weight — consider partial profit booking.",
    };
  }

  if (returnPercent < -8 && weight <= 10) {
    return {
      label: "Recovery Watch",
      tone: "neutral",
      text: "Weak performer, but size is still controlled.",
    };
  }

  if (returnPercent >= 5 && gainLoss > 0) {
    return {
      label: "Accumulate",
      tone: "positive",
      text: "Healthy momentum without excessive concentration.",
    };
  }

  return {
    label: "Hold",
    tone: "neutral",
    text: "Balanced position for now.",
  };
}

function buildUltraInsights(data) {
  const holdings = Array.isArray(data?.holdings) ? data.holdings : [];
  const sectorExposure = data?.sector_exposure || {};

  if (!holdings.length) {
    return {
      strongestPerformer: null,
      concentrationWatch: null,
      recoveryCandidate: null,
      balanceTarget: null,
      hottestSector: null,
    };
  }

  const strongestPerformer = [...holdings].sort(
    (a, b) => safeNumber(b?.return_percent) - safeNumber(a?.return_percent)
  )[0];

  const concentrationWatch = [...holdings].sort(
    (a, b) => safeNumber(b?.weight) - safeNumber(a?.weight)
  )[0];

  const recoveryCandidate =
    [...holdings]
      .filter((item) => safeNumber(item?.return_percent) < 0)
      .sort(
        (a, b) => safeNumber(a?.return_percent) - safeNumber(b?.return_percent)
      )[0] || null;

  const balanceTarget =
    [...holdings]
      .filter((item) => safeNumber(item?.weight) < 12)
      .sort(
        (a, b) => safeNumber(b?.return_percent) - safeNumber(a?.return_percent)
      )[0] || null;

  const hottestSector =
    Object.entries(sectorExposure).sort(
      (a, b) => safeNumber(b?.[1]) - safeNumber(a?.[1])
    )[0] || null;

  return {
    strongestPerformer,
    concentrationWatch,
    recoveryCandidate,
    balanceTarget,
    hottestSector,
  };
}

function PortfolioRiskAnalyzer({
  setSelectedSymbol,
  setActivePage,
  isProUser = false,
  onToggleProMode,
}) {
  const [positions, setPositions] = useState([]);
  const [portfolioSyncLoading, setPortfolioSyncLoading] = useState(true);
  const [portfolioSyncError, setPortfolioSyncError] = useState("");
  const { addSymbol } = useWatchlist();

  const overviewPositions = useMemo(() => {
    return positions
      .filter((item) => item.symbol.trim() && Number(item.shares) > 0)
      .map((item) => ({
        symbol: item.symbol.trim().toUpperCase(),
        quantity: Number(item.shares),
        average_price: Number(item.avg_buy_price || 0),
      }));
  }, [positions]);

  const { data, loading, error } = usePortfolioOverview(overviewPositions);

  const totalShares = useMemo(() => {
    return positions.reduce(
      (sum, item) => sum + (parseFloat(item.shares) || 0),
      0
    );
  }, [positions]);

  const holdingCount = positions.filter((item) => item.symbol.trim()).length;

  const averageBuyPrice = useMemo(() => {
    const valid = positions.filter(
      (item) =>
        item.symbol.trim() &&
        Number(item.shares) > 0 &&
        Number(item.avg_buy_price) >= 0
    );

    if (!valid.length) return 0;

    const totalCost = valid.reduce(
      (sum, item) =>
        sum + Number(item.shares || 0) * Number(item.avg_buy_price || 0),
      0
    );

    return totalShares > 0 ? totalCost / totalShares : 0;
  }, [positions, totalShares]);

  const ultraInsights = useMemo(() => buildUltraInsights(data || {}), [data]);

  const portfolioScore = data
    ? Math.round(
        (data.diversification_score * 0.4 +
          (1 - data.risk_score) * 0.4 +
          (1 - data.concentration_score) * 0.2) *
          100
      )
    : null;

  useEffect(() => {
    async function loadHoldings() {
      setPortfolioSyncLoading(true);
      setPortfolioSyncError("");

      try {
        setPositions([createEmptyPosition()]);

        const formatted = holdings.map((item) => ({
          id: item.id,
          symbol: item.symbol || "",
          shares: item.quantity?.toString() ?? "",
          avg_buy_price: item.average_price?.toString() ?? "",
          isSaving: false,
        }));

        setPositions(formatted);
      } catch (err) {
        setPortfolioSyncError(err.message || "Failed to load portfolio holdings");
      } finally {
        setPortfolioSyncLoading(false);
      }
    }

    loadHoldings();
  }, []);

  function handlePositionChange(index, field, value) {
    setPositions((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]:
                field === "shares" || field === "avg_buy_price"
                  ? value
                  : value.toUpperCase(),
            }
          : item
      )
    );
  }

  function handleAddPosition() {
    setPositions((prev) => [...prev, createEmptyPosition()]);
  }

  async function handleSavePosition(index) {
    const item = positions[index];
    const symbol = item.symbol.trim().toUpperCase();
    const quantity = Number(item.shares);
    const average_price = Number(item.avg_buy_price);

    if (!symbol) {
      setPortfolioSyncError("Symbol is required.");
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setPortfolioSyncError("Shares must be greater than 0.");
      return;
    }

    if (!Number.isFinite(average_price) || average_price < 0) {
      setPortfolioSyncError("Average buy price must be 0 or greater.");
      return;
    }

    setPortfolioSyncError("");

    setPositions((prev) =>
      prev.map((position, i) =>
        i === index ? { ...position, isSaving: true } : position
      )
    );

    try {
      if (item.id) {
        const updated = await updatePortfolioHolding(item.id, {
          symbol,
          quantity,
          average_price,
        });

        setPositions((prev) =>
          prev.map((position, i) =>
            i === index
              ? {
                  ...position,
                  id: updated.id,
                  symbol: updated.symbol,
                  shares: String(updated.quantity),
                  avg_buy_price: String(updated.average_price),
                  isSaving: false,
                }
              : position
          )
        );
      } else {
        const saved = await addPortfolioHolding({
          symbol,
          quantity,
          average_price,
        });

        setPositions((prev) =>
          prev.map((position, i) =>
            i === index
              ? {
                  ...position,
                  id: saved.id,
                  symbol: saved.symbol,
                  shares: String(saved.quantity),
                  avg_buy_price: String(saved.average_price),
                  isSaving: false,
                }
              : position
          )
        );
      }
    } catch (err) {
      setPortfolioSyncError(err.message || "Failed to save holding");

      setPositions((prev) =>
        prev.map((position, i) =>
          i === index ? { ...position, isSaving: false } : position
        )
      );
    }
  }

  async function handleRemovePosition(index) {
    const item = positions[index];

    try {
      if (item.id) {
        await deletePortfolioHolding(item.id);
      }

      setPositions((prev) => prev.filter((_, i) => i !== index));
      setPortfolioSyncError("");
    } catch (err) {
      setPortfolioSyncError(err.message || "Failed to delete holding");
    }
  }

  async function handleAddToWatchlist(symbol) {
    if (!symbol) return;
    try {
      await addSymbol(symbol);
    } catch (err) {
      console.error("Failed to add to watchlist:", err);
    }
  }

  function navigateTo(page, symbol) {
    if (!page) return;

    if (symbol) {
      setSelectedSymbol?.(symbol);
    }

    if (setActivePage) {
      setActivePage(page);
      return;
    }

    window.dispatchEvent(
      new CustomEvent("finpulse:navigate", {
        detail: { page, symbol },
      })
    );
  }

  function handleCompare(symbol) {
    if (!symbol) return;
    navigateTo("compare", symbol);
  }

  function handleOpen(symbol) {
    if (!symbol) return;
    navigateTo("dashboard", symbol);
  }

  const riskScoreText =
    data?.risk_score !== undefined && data?.risk_score !== null
      ? `${(data.risk_score * 100).toFixed(1)}%`
      : "N/A";

  return (
    <div className="portfolio-command-stack portfolio-command-stack-v2">
      <section className="section-card portfolio-risk-card premium-portfolio-risk-card portfolio-risk-card-v2">
        <div className="portfolio-hero-strip portfolio-hero-strip-v2">
          <div className="portfolio-hero-left">
            <p className="section-kicker firepulse-kicker">FirePulse AI</p>
            <h2 className="firepulse-title">Your Portfolio Intelligence</h2>
            <p>
              Real-time risk scoring, allocation insights, and AI-powered
              portfolio decisions.
            </p>

            <div className="action-row portfolio-hero-pill-row">
              <span className="metric-pill">⚡ Live Risk Engine</span>
              <span className="metric-pill">🧠 AI Allocation</span>
              <span className="metric-pill">📊 Rebalance Ready</span>
            </div>
          </div>

          <div className="portfolio-hero-stats-grid portfolio-hero-stats-grid-v2">
            <div className="hero-stat">
              <span>Risk Score</span>
              <strong>{riskScoreText}</strong>
            </div>

            <div className="hero-stat">
              <span>Diversification</span>
              <strong>{formatScore(data?.diversification_score)}</strong>
            </div>

            <div className="hero-stat">
              <span>Concentration</span>
              <strong>{formatScore(data?.concentration_score)}</strong>
            </div>

            <div className="portfolio-score-card">
              <span className="score-label">Portfolio Score</span>
              <strong className="score-value">
                {portfolioScore !== null ? `${portfolioScore}/100` : "N/A"}
              </strong>
              <p className="score-text">
                {portfolioScore === null
                  ? "Add holdings to generate a score"
                  : portfolioScore > 75
                  ? "Excellent allocation"
                  : portfolioScore > 50
                  ? "Balanced but improvable"
                  : "Needs optimization"}
              </p>
            </div>
          </div>
        </div>

        <div className="portfolio-risk-header portfolio-risk-header-v2">
          <div>
            <h2>Portfolio Risk Analyzer</h2>
            <p className="chart-subtitle">
              Analyze diversification, volatility, concentration, and performance
            </p>
          </div>
        </div>

        <div className="portfolio-editor portfolio-editor-modern portfolio-editor-modern-v2">
          <div className="portfolio-editor-topbar portfolio-editor-topbar-v2">
            <div>
              <h3 className="portfolio-editor-title">Enter Your Holdings</h3>
              <p className="portfolio-editor-subtitle">
                Add stocks with quantity and average buy price
              </p>
            </div>

            <div className="portfolio-topbar-actions">
              <AppButton onClick={handleAddPosition}>+ Add Holding</AppButton>
            </div>
          </div>

          {portfolioSyncError ? (
            <div style={{ marginBottom: "1rem" }}>
              <ErrorMessage message={portfolioSyncError} />
            </div>
          ) : null}

          {portfolioSyncLoading ? (
            <div className="portfolio-loading-stack portfolio-loading-stack-v2">
              <div className="section-card">
                <LoadingBar height={8} />
              </div>
            </div>
          ) : positions.length === 0 ? (
            <div className="portfolio-empty-state portfolio-empty-state-v2">
              <div className="portfolio-empty-icon">📊</div>
              <h4>No holdings added yet</h4>
              <p>
                Start by adding a stock to generate allocation, risk,
                performance, and rebalancing insights.
              </p>
              <AppButton onClick={handleAddPosition}>
                Add Your First Holding
              </AppButton>
            </div>
          ) : (
            <>
              <div className="portfolio-holdings-grid portfolio-holdings-grid-v2">
                {positions.map((position, index) => (
                  <div
                    key={position.id ?? `new-${index}`}
                    className="portfolio-position-card premium-position-card portfolio-position-card-v2"
                  >
                    <div className="portfolio-position-header">
                      <div>
                        <h4 className="portfolio-position-title">
                          Holding {index + 1}
                        </h4>
                        <p className="portfolio-position-sub">
                          Edit position details
                        </p>
                      </div>

                      <button
                        type="button"
                        className="portfolio-remove-btn premium-remove-btn"
                        onClick={() => handleRemovePosition(index)}
                      >
                        ✕
                      </button>
                    </div>

                    <div className="portfolio-position-fields premium-fields">
                      <div className="portfolio-field">
                        <label>Symbol</label>
                        <input
                          type="text"
                          value={position.symbol}
                          onChange={(e) =>
                            handlePositionChange(index, "symbol", e.target.value)
                          }
                          placeholder="e.g. RELIANCE.NS"
                          className="portfolio-input premium-input"
                        />
                      </div>

                      <div className="portfolio-field">
                        <label>Shares</label>
                        <input
                          type="number"
                          value={position.shares}
                          onChange={(e) =>
                            handlePositionChange(index, "shares", e.target.value)
                          }
                          placeholder="e.g. 10"
                          className="portfolio-input premium-input"
                        />
                      </div>

                      <div className="portfolio-field">
                        <label>Avg Buy Price</label>
                        <input
                          type="number"
                          value={position.avg_buy_price}
                          onChange={(e) =>
                            handlePositionChange(
                              index,
                              "avg_buy_price",
                              e.target.value
                            )
                          }
                          placeholder="e.g. 1400"
                          className="portfolio-input premium-input"
                        />
                      </div>
                    </div>

                    <div className="portfolio-actions-row">
                      <AppButton
                        onClick={() => handleSavePosition(index)}
                        disabled={position.isSaving}
                      >
                        {position.isSaving
                          ? "Saving..."
                          : position.id
                          ? "Update Holding"
                          : "Save Holding"}
                      </AppButton>
                    </div>
                  </div>
                ))}
              </div>

              <div className="portfolio-summary-grid premium-portfolio-summary-grid portfolio-summary-grid-v2">
                <div className="portfolio-summary-card premium-portfolio-summary-card">
                  <span className="portfolio-summary-kicker">Portfolio Base</span>
                  <span>Total Shares</span>
                  <strong className="portfolio-summary-value">
                    {totalShares.toFixed(2)}
                  </strong>
                </div>

                <div className="portfolio-summary-card premium-portfolio-summary-card">
                  <span className="portfolio-summary-kicker">Holdings</span>
                  <span>Active Positions</span>
                  <strong className="portfolio-summary-value">
                    {holdingCount}
                  </strong>
                </div>

                <div className="portfolio-summary-card premium-portfolio-summary-card">
                  <span className="portfolio-summary-kicker">Cost Basis</span>
                  <span>Average Buy Price</span>
                  <strong className="portfolio-summary-value">
                    {holdingCount ? averageBuyPrice.toFixed(2) : "N/A"}
                  </strong>
                </div>

                <div className="portfolio-summary-card premium-portfolio-summary-card">
                  <span className="portfolio-summary-kicker">Mode</span>
                  <span>Analysis State</span>
                  <strong className="portfolio-summary-value">
                    {holdingCount ? "Live" : "Waiting"}
                  </strong>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {!!overviewPositions.length && loading ? (
        <div className="portfolio-loading-stack portfolio-loading-stack-v2">
          <div className="section-card">
            <LoadingBar height={8} />
          </div>

          <div className="section-card">
            <LoadingBar height={8} />
          </div>
        </div>
      ) : (
        <>
          {!!overviewPositions.length && (
            <section className="portfolio-flow-section portfolio-flow-section-chart">
              <PortfolioPerformanceChart positions={overviewPositions} />
            </section>
          )}

          {!!overviewPositions.length && !loading && !error && data && (
            <section className="portfolio-overview-split portfolio-overview-split-v2">
              <PortfolioPerformancePanel overview={data || {}} />
              <PortfolioAllocationChart positions={data?.holdings || []} />
            </section>
          )}
        </>
      )}

      {!!overviewPositions.length && !loading && !error && data && (
        <section className="portfolio-flow-section portfolio-flow-section-ai">
          <PortfolioAISummary data={data} />
        </section>
      )}

      {error && <ErrorMessage message={error} />}

      {!!overviewPositions.length && !loading && !error && data && (
        <section className="section-card ultra-portfolio-lab premium-decision-lab-v3 portfolio-lab-section-v2">
          <div className="premium-lab-shell">
            <div className="ultra-portfolio-lab-header premium-lab-header-v3">
              <div className="premium-lab-title-wrap">
                <p className="section-kicker">Ultra Portfolio Engine</p>
                <h3>Decision &amp; Rebalance Lab</h3>
                <p className="chart-subtitle">
                  Faster decisions on what to trim, hold, add, or monitor.
                </p>
              </div>

              <div className="premium-lab-badge-v3">
                <span className="premium-lab-badge-icon">⚡</span>
                <span>Smart Allocation</span>
              </div>
            </div>

            <div className="premium-ultra-grid-v3">
              <div className="premium-ultra-card-v3 featured strongest">
                <div className="premium-ultra-card-head-v3">
                  <span className="premium-ultra-pill-v3 green">
                    Strongest Performer
                  </span>
                  <span className="premium-ultra-mini-icon">↗</span>
                </div>

                <div className="premium-ultra-symbol-v3">
                  {ultraInsights.strongestPerformer?.symbol || "—"}
                </div>

                <p className="premium-ultra-copy-v3">
                  {ultraInsights.strongestPerformer
                    ? `Return ${formatPercent(
                        ultraInsights.strongestPerformer.return_percent
                      )}`
                    : "Waiting for portfolio performance data."}
                </p>

                <div className="premium-ultra-sheen" />

                {ultraInsights.strongestPerformer?.symbol && (
                  <div className="premium-ultra-actions-v3">
                    <button
                      type="button"
                      onClick={() =>
                        handleAddToWatchlist(
                          ultraInsights.strongestPerformer.symbol
                        )
                      }
                    >
                      + Watch
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleCompare(ultraInsights.strongestPerformer.symbol)
                      }
                    >
                      Compare
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleOpen(ultraInsights.strongestPerformer.symbol)
                      }
                    >
                      Open
                    </button>
                  </div>
                )}
              </div>

              <div className="premium-ultra-card-v3 concentration">
                <div className="premium-ultra-card-head-v3">
                  <span className="premium-ultra-pill-v3 blue">
                    Concentration Watch
                  </span>
                  <span className="premium-ultra-mini-icon">◔</span>
                </div>

                <div className="premium-ultra-symbol-v3">
                  {ultraInsights.concentrationWatch?.symbol || "—"}
                </div>

                <p className="premium-ultra-copy-v3">
                  {ultraInsights.concentrationWatch
                    ? `Weight ${formatPercent(
                        ultraInsights.concentrationWatch.weight
                      )}`
                    : "No position concentration detected yet."}
                </p>

                <div className="premium-signal-meter">
                  <div
                    className="premium-signal-fill blue"
                    style={{
                      width: `${Math.min(
                        Number(ultraInsights.concentrationWatch?.weight || 0),
                        100
                      )}%`,
                    }}
                  />
                </div>

                {ultraInsights.concentrationWatch?.symbol && (
                  <div className="premium-ultra-actions-v3">
                    <button
                      type="button"
                      onClick={() =>
                        handleCompare(ultraInsights.concentrationWatch.symbol)
                      }
                    >
                      Compare
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleOpen(ultraInsights.concentrationWatch.symbol)
                      }
                    >
                      Review
                    </button>
                  </div>
                )}
              </div>

              <div className="premium-ultra-card-v3 balance-target">
                <div className="premium-ultra-card-head-v3">
                  <span className="premium-ultra-pill-v3 amber">
                    Balance Target
                  </span>
                  <span className="premium-ultra-mini-icon">◎</span>
                </div>

                <div className="premium-ultra-symbol-v3">
                  {ultraInsights.balanceTarget?.symbol || "—"}
                </div>

                <p className="premium-ultra-copy-v3">
                  {ultraInsights.balanceTarget
                    ? "Relatively underweighted compared to its current strength."
                    : "No clear balance target yet."}
                </p>

                <div className="premium-signal-meter">
                  <div
                    className="premium-signal-fill amber"
                    style={{
                      width: ultraInsights.balanceTarget ? "54%" : "14%",
                    }}
                  />
                </div>

                {ultraInsights.balanceTarget?.symbol && (
                  <div className="premium-ultra-actions-v3">
                    <button
                      type="button"
                      onClick={() =>
                        handleAddToWatchlist(ultraInsights.balanceTarget.symbol)
                      }
                    >
                      + Watch
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleCompare(ultraInsights.balanceTarget.symbol)
                      }
                    >
                      Compare
                    </button>
                  </div>
                )}
              </div>

              <div className="premium-ultra-card-v3 recovery">
                <div className="premium-ultra-card-head-v3">
                  <span className="premium-ultra-pill-v3 red">
                    Recovery Candidate
                  </span>
                  <span className="premium-ultra-mini-icon">↺</span>
                </div>

                <div className="premium-ultra-symbol-v3">
                  {ultraInsights.recoveryCandidate?.symbol || "—"}
                </div>

                <p className="premium-ultra-copy-v3">
                  {ultraInsights.recoveryCandidate
                    ? `Return ${formatPercent(
                        ultraInsights.recoveryCandidate.return_percent
                      )}`
                    : "No major laggard in the current portfolio."}
                </p>

                <div className="premium-signal-meter">
                  <div
                    className="premium-signal-fill red"
                    style={{
                      width: `${Math.min(
                        Math.abs(
                          Number(
                            ultraInsights.recoveryCandidate?.return_percent || 0
                          )
                        ),
                        100
                      )}%`,
                    }}
                  />
                </div>

                {ultraInsights.recoveryCandidate?.symbol && (
                  <div className="premium-ultra-actions-v3">
                    <button
                      type="button"
                      onClick={() =>
                        handleAddToWatchlist(
                          ultraInsights.recoveryCandidate.symbol
                        )
                      }
                    >
                      + Watch
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleOpen(ultraInsights.recoveryCandidate.symbol)
                      }
                    >
                      Open
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="premium-guidance-board-v3">
              <div className="premium-guidance-board-header">
                <span className="premium-guidance-board-kicker">
                  Action Notes
                </span>
                <span className="premium-guidance-board-chip">
                  Live Guidance
                </span>
              </div>

              <div className="premium-guidance-grid-v3">
                <div className="premium-guidance-card-v3">
                  <span className="premium-guidance-pill-v3 trim">
                    Trim Candidate
                  </span>
                  <p>
                    {ultraInsights.concentrationWatch
                      ? `${ultraInsights.concentrationWatch.symbol} is your largest weight. If concentration risk rises further, this is the first place to review.`
                      : "Trim guidance will appear once positions are loaded."}
                  </p>
                </div>

                <div className="premium-guidance-card-v3">
                  <span className="premium-guidance-pill-v3 add">
                    Add Candidate
                  </span>
                  <p>
                    {ultraInsights.balanceTarget
                      ? `${ultraInsights.balanceTarget.symbol} looks like a cleaner add candidate because it is not dominating the portfolio yet.`
                      : "Add guidance will appear once balance opportunities are detected."}
                  </p>
                </div>

                <div className="premium-guidance-card-v3">
                  <span className="premium-guidance-pill-v3 sector">
                    Sector Pressure
                  </span>
                  <p>
                    {ultraInsights.hottestSector
                      ? `${ultraInsights.hottestSector[0]} currently leads your exposure at ${formatPercent(
                          ultraInsights.hottestSector[1]
                        )}.`
                      : "Sector pressure data will appear once exposure is available."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {!!overviewPositions.length && !loading && !error && data && (
        <section className="portfolio-flow-section portfolio-flow-section-rebalance">
          {isProUser ? (
            <PortfolioRebalancePanel
              recommendations={data?.recommendations || []}
              portfolioValue={data?.total_value || 0}
            />
          ) : (
            <SectionCard
              title="AI Rebalancing"
              subtitle="Exact buy and sell suggestions with FirePulse Pro"
              className="premium-lock-card"
              actions={<AppButton onClick={onToggleProMode}>Unlock Pro</AppButton>}
            >
              <div className="locked-feature">
                <h3>🔒 AI Rebalancing</h3>
                <p>Get exact buy/sell suggestions with Pro.</p>
              </div>
            </SectionCard>
          )}
        </section>
      )}

      {!!overviewPositions.length && !loading && !error && data && (
        <section className="portfolio-flow-section portfolio-flow-section-holdings">
          <PortfolioHoldingsTable
            holdings={data.holdings}
            getHoldingAction={getHoldingAction}
          />
        </section>
      )}
    </div>
  );
}

export default PortfolioRiskAnalyzer;