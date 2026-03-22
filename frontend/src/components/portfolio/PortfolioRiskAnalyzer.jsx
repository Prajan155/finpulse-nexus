import { useEffect, useMemo, useState } from "react";
import usePortfolioOverview from "../../hooks/usePortfolioOverview";
import useWatchlist from "../../hooks/useWatchlist";
import LoadingBar from "../common/LoadingBar";
import ErrorMessage from "../common/ErrorMessage";
import PortfolioHoldingsTable from "./PortfolioHoldingsTable";
import PortfolioPerformanceChart from "./PortfolioPerformanceChart";
import PortfolioAISummary from "./PortfolioAISummary";
import PortfolioRebalancePanel from "./PortfolioRebalancePanel";
import PortfolioPerformancePanel from "./PortfolioPerformancePanel";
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

function PortfolioRiskAnalyzer({ setSelectedSymbol, setActivePage }) {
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

  const ultraInsights = useMemo(() => buildUltraInsights(data || {}), [data]);

  useEffect(() => {
    async function loadHoldings() {
      setPortfolioSyncLoading(true);
      setPortfolioSyncError("");

      try {
        const holdings = await getPortfolioHoldings();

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
    <section className="section-card portfolio-risk-card premium-portfolio-risk-card">
      <div className="portfolio-hero-strip">
        <div className="portfolio-hero-left">
          <p className="section-kicker">FirePulse AI</p>
          <h2>Your Portfolio Intelligence</h2>
          <p>
            Real-time risk scoring, allocation insights, and AI-powered portfolio
            decisions.
          </p>
        </div>

        <div className="portfolio-hero-stats">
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
        </div>
      </div>

      <div className="portfolio-risk-header">
        <div>
          <h2>Portfolio Risk Analyzer</h2>
          <p className="chart-subtitle">
            Analyze diversification, volatility, concentration, and performance
          </p>
        </div>
      </div>

      <div className="portfolio-editor portfolio-editor-modern">
        <div className="portfolio-editor-topbar">
          <div>
            <h3 className="portfolio-editor-title">Enter Your Holdings</h3>
            <p className="portfolio-editor-subtitle">
              Add stocks with quantity and average buy price
            </p>
          </div>

          <button
            type="button"
            className="portfolio-add-btn"
            onClick={handleAddPosition}
          >
            + Add Holding
          </button>
        </div>

        {portfolioSyncError ? (
          <div style={{ marginBottom: "1rem" }}>
            <ErrorMessage message={portfolioSyncError} />
          </div>
        ) : null}

        {portfolioSyncLoading ? (
          <div className="portfolio-loading-stack">
            <div className="section-card">
              <LoadingBar height={8} />
            </div>
          </div>
        ) : positions.length === 0 ? (
          <div className="portfolio-empty-state">
            <div className="portfolio-empty-icon">📊</div>
            <h4>No holdings added yet</h4>
            <p>
              Start by adding a stock to generate allocation, risk, performance,
              and rebalancing insights.
            </p>
            <button
              type="button"
              className="portfolio-add-btn portfolio-add-btn-large"
              onClick={handleAddPosition}
            >
              Add Your First Holding
            </button>
          </div>
        ) : (
          <>
            <div className="portfolio-holdings-grid">
              {positions.map((position, index) => (
                <div
                  key={position.id ?? `new-${index}`}
                  className="portfolio-position-card premium-position-card"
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

                  <div className="portfolio-actions" style={{ marginTop: "1rem" }}>
                    <button
                      type="button"
                      className="portfolio-save-btn premium-save-btn"
                      onClick={() => handleSavePosition(index)}
                      disabled={position.isSaving}
                    >
                      {position.isSaving
                        ? "Saving..."
                        : position.id
                        ? "Update Holding"
                        : "Save Holding"}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="portfolio-actions">
              <div className="portfolio-total-weight modern-total-weight">
                <span>Total Shares</span>
                <strong style={{ color: "#e5e7eb" }}>
                  {totalShares.toFixed(2)}
                </strong>
              </div>
            </div>
          </>
        )}
      </div>

      {!!overviewPositions.length && loading ? (
        <div className="portfolio-loading-stack">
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
            <PortfolioPerformanceChart positions={overviewPositions} />
          )}
          {!!overviewPositions.length && (
            <PortfolioPerformancePanel overview={data || {}} />
          )}
        </>
      )}

      {!!overviewPositions.length && !loading && !error && data && (
        <PortfolioRebalancePanel
          recommendations={data?.recommendations || []}
          portfolioValue={data?.total_value || 0}
        />
      )}

      {!!overviewPositions.length && !loading && !error && data && (
        <PortfolioAISummary data={data} />
      )}

      {error && <ErrorMessage message={error} />}

      {!!overviewPositions.length && !loading && !error && data && (
        <>
          <div className="portfolio-summary-grid premium-portfolio-summary-grid">
            <div className="portfolio-summary-card premium-portfolio-summary-card">
              <span className="portfolio-summary-kicker">Risk Engine</span>
              <span>Portfolio Risk Score</span>
              <strong className="portfolio-summary-value">{riskScoreText}</strong>
            </div>

            <div className="portfolio-summary-card premium-portfolio-summary-card">
              <span className="portfolio-summary-kicker">Balance</span>
              <span>Diversification Score</span>
              <strong className="portfolio-summary-value">
                {formatScore(data.diversification_score)}
              </strong>
            </div>

            <div className="portfolio-summary-card premium-portfolio-summary-card">
              <span className="portfolio-summary-kicker">Exposure</span>
              <span>Concentration Score</span>
              <strong className="portfolio-summary-value">
                {formatScore(data.concentration_score)}
              </strong>
            </div>

            <div className="portfolio-summary-card premium-portfolio-summary-card risk-level-card">
              <span className="portfolio-summary-kicker">Risk Signal</span>
              <span>Risk Level</span>
              <strong
                className={`portfolio-summary-value ${
                  String(data.risk_level || "").toLowerCase() === "high"
                    ? "negative"
                    : String(data.risk_level || "").toLowerCase() === "low"
                    ? "positive"
                    : "neutral"
                }`}
              >
                {data.risk_level || "N/A"}
              </strong>
            </div>
          </div>

          <section className="section-card ultra-portfolio-lab">
            <div className="ultra-portfolio-lab-header">
              <div>
                <p className="section-kicker">Ultra Portfolio Engine</p>
                <h3>Decision & Rebalance Lab</h3>
                <p className="chart-subtitle">
                  Faster decisions on what to trim, hold, add, or monitor.
                </p>
              </div>
              <div className="ultra-portfolio-badge">⚡ Smart Allocation</div>
            </div>

            <div className="ultra-portfolio-grid">
              <div className="ultra-portfolio-card green">
                <span>Strongest Performer</span>
                <strong>{ultraInsights.strongestPerformer?.symbol || "—"}</strong>
                <p>
                  {ultraInsights.strongestPerformer
                    ? `Return ${formatPercent(
                        ultraInsights.strongestPerformer.return_percent
                      )}`
                    : "Waiting for portfolio performance data."}
                </p>

                {ultraInsights.strongestPerformer?.symbol && (
                  <div className="ultra-card-actions">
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

              <div className="ultra-portfolio-card blue">
                <span>Concentration Watch</span>
                <strong>{ultraInsights.concentrationWatch?.symbol || "—"}</strong>
                <p>
                  {ultraInsights.concentrationWatch
                    ? `Weight ${formatPercent(
                        ultraInsights.concentrationWatch.weight
                      )}`
                    : "No position concentration detected yet."}
                </p>

                {ultraInsights.concentrationWatch?.symbol && (
                  <div className="ultra-card-actions">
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

              <div className="ultra-portfolio-card amber">
                <span>Balance Target</span>
                <strong>{ultraInsights.balanceTarget?.symbol || "—"}</strong>
                <p>
                  {ultraInsights.balanceTarget
                    ? "Relatively underweighted compared to its current strength."
                    : "No clear balance target yet."}
                </p>

                {ultraInsights.balanceTarget?.symbol && (
                  <div className="ultra-card-actions">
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

              <div className="ultra-portfolio-card red">
                <span>Recovery Candidate</span>
                <strong>{ultraInsights.recoveryCandidate?.symbol || "—"}</strong>
                <p>
                  {ultraInsights.recoveryCandidate
                    ? `Return ${formatPercent(
                        ultraInsights.recoveryCandidate.return_percent
                      )}`
                    : "No major laggard in the current portfolio."}
                </p>

                {ultraInsights.recoveryCandidate?.symbol && (
                  <div className="ultra-card-actions">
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

            <div className="ultra-portfolio-guidance">
              <div className="ultra-guidance-item">
                <span className="ultra-guidance-label">Trim Candidate</span>
                <p>
                  {ultraInsights.concentrationWatch
                    ? `${ultraInsights.concentrationWatch.symbol} is your largest weight. If concentration risk rises further, this is the first place to review.`
                    : "Trim guidance will appear once positions are loaded."}
                </p>
              </div>

              <div className="ultra-guidance-item">
                <span className="ultra-guidance-label">Add Candidate</span>
                <p>
                  {ultraInsights.balanceTarget
                    ? `${ultraInsights.balanceTarget.symbol} looks like a cleaner add candidate because it is not dominating the portfolio yet.`
                    : "Add guidance will appear once balance opportunities are detected."}
                </p>
              </div>

              <div className="ultra-guidance-item">
                <span className="ultra-guidance-label">Sector Pressure</span>
                <p>
                  {ultraInsights.hottestSector
                    ? `${ultraInsights.hottestSector[0]} currently leads your exposure at ${formatPercent(
                        ultraInsights.hottestSector[1]
                      )}.`
                    : "Sector pressure data will appear once exposure is available."}
                </p>
              </div>
            </div>
          </section>

          <PortfolioHoldingsTable
            holdings={data.holdings}
            getHoldingAction={getHoldingAction}
          />

          <div className="portfolio-insights-card premium-portfolio-insights-card">
            <div className="portfolio-insights-header">
              <div>
                <p className="section-kicker">Risk & Opportunity Map</p>
                <h3>Portfolio Insight Board</h3>
                <p className="chart-subtitle">
                  A focused view of sector concentration, risk pressure, and
                  upside opportunities
                </p>
              </div>
            </div>

            {data?.sector_exposure &&
              Object.keys(data.sector_exposure).length > 0 && (
                <div className="portfolio-insight-exposure-block">
                  <div className="portfolio-insight-exposure-head">
                    <span className="portfolio-insight-section-label">
                      Sector Exposure
                    </span>
                  </div>

                  <div className="portfolio-chip-wrap premium-portfolio-chip-wrap">
                    {Object.entries(data.sector_exposure).map(
                      ([sector, weight], index) => (
                        <span
                          key={index}
                          className="portfolio-chip portfolio-chip-animated premium-portfolio-chip"
                          style={{ animationDelay: `${index * 0.2}s` }}
                        >
                          {sector}: {formatPercent(weight)}
                        </span>
                      )
                    )}
                  </div>
                </div>
              )}

            <div className="portfolio-insight-grid">
              {!!data?.top_risks?.length && (
                <div className="portfolio-insight-column premium-risk-column">
                  <div className="portfolio-insight-column-head">
                    <span className="portfolio-insight-icon risk-icon">●</span>
                    <h3>Top Risks</h3>
                  </div>

                  <ul className="portfolio-warning-list premium-warning-list">
                    {data.top_risks.map((risk, index) => (
                      <li
                        key={index}
                        className="premium-insight-item premium-risk-item"
                        style={{ animationDelay: `${index * 0.12}s` }}
                      >
                        {risk}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {!!data?.top_opportunities?.length && (
                <div className="portfolio-insight-column premium-opportunity-column">
                  <div className="portfolio-insight-column-head">
                    <span className="portfolio-insight-icon opportunity-icon">
                      ●
                    </span>
                    <h3>Top Opportunities</h3>
                  </div>

                  <ul className="portfolio-warning-list premium-warning-list">
                    {data.top_opportunities.map((item, index) => (
                      <li
                        key={index}
                        className="premium-insight-item premium-opportunity-item"
                        style={{ animationDelay: `${index * 0.12 + 0.08}s` }}
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default PortfolioRiskAnalyzer;