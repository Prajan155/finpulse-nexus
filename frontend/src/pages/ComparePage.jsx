import { useEffect, useMemo, useState } from "react";
import useCompareStocks from "../hooks/useCompareStocks";
import useWatchlist from "../hooks/useWatchlist";

import CompareSelectorBar from "../components/compare/CompareSelectorBar";
import CompareSummaryCards from "../components/compare/CompareSummaryCards";
import CompareMetricsTable from "../components/compare/CompareMetricsTable";
import ComparePerformanceChart from "../components/compare/ComparePerformanceChart";
import CompareInsightsPanel from "../components/compare/CompareInsightsPanel";
import CompareCorrelationInsight from "../components/compare/CompareCorrelationInsights";
import FirePulsePanel from "../components/fireboy/FireboyPanel";

import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorMessage from "../components/common/ErrorMessage";
import Toast from "../components/common/Toast";

function ComparePage() {
  const [compareSymbols, setCompareSymbols] = useState([]);
  const [range, setRange] = useState("3mo");
  const [toast, setToast] = useState(null);

  const { addSymbol } = useWatchlist();

  const safeSymbols = useMemo(() => {
    return [
      ...new Set(
        compareSymbols
          .map((s) => String(s || "").trim().toUpperCase())
          .filter(Boolean)
      ),
    ].slice(0, 4);
  }, [compareSymbols]);

  const { data, loading, error } = useCompareStocks(safeSymbols, range);

  useEffect(() => {
    if (!toast) return undefined;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, 2400);

    return () => window.clearTimeout(timer);
  }, [toast]);

  const safeData = {
    companies: data?.companies || [],
    metric_winners: data?.metric_winners || {},
    history: data?.history || [],
    symbols: data?.symbols || safeSymbols,
    correlation: data?.correlation || {},
  };

  const rankedSymbols = useMemo(() => {
    if (!safeData.history.length) return safeData.symbols;

    const perf = {};
    safeData.symbols.forEach((s) => {
      perf[s] = 0;
    });

    safeData.history.forEach((point, index) => {
      if (index === 0) return;

      safeData.symbols.forEach((symbol) => {
        const prev = safeData.history[index - 1]?.values?.[symbol];
        const curr = point.values?.[symbol];

        if (prev != null && curr != null && Number(prev) !== 0) {
          perf[symbol] += (Number(curr) - Number(prev)) / Number(prev);
        }
      });
    });

    return [...safeData.symbols].sort((a, b) => (perf[b] || 0) - (perf[a] || 0));
  }, [safeData.history, safeData.symbols]);

  const leaderSymbol = rankedSymbols[0] || safeSymbols[0] || null;
  const runnerUpSymbol = rankedSymbols[1] || safeSymbols[1] || null;

  const handleAddToWatchlist = async (symbol) => {
    try {
      await addSymbol(symbol);
      setToast({ type: "success", message: `${symbol} added to watchlist` });
    } catch {
      setToast({ type: "error", message: `Failed to add ${symbol}` });
    }
  };

  const hasSymbols = safeSymbols.length > 0;
  const hasEnoughSymbols = safeSymbols.length >= 2;
  const showWorkspace = hasEnoughSymbols && !loading && !error;

  return (
    <div className="compare-page-ultra ultra-compare-page-v2">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <CompareSelectorBar
        symbols={safeSymbols}
        setSymbols={setCompareSymbols}
        range={range}
        setRange={setRange}
      />

      {!hasSymbols && (
        <div className="compare-empty">
          Add 2–4 stocks to unlock the full comparison workspace.
        </div>
      )}

      {hasSymbols && !hasEnoughSymbols && (
        <div className="compare-empty">
          Add one more stock to start comparing performance, metrics, and correlation.
        </div>
      )}

      {hasEnoughSymbols && loading && (
        <LoadingSpinner text="Loading comparison workspace..." />
      )}

      {hasEnoughSymbols && error && <ErrorMessage message={error} />}

      {showWorkspace && (
        <>
          <div className="compare-hero ultra-compare-hero ultra-compare-battle-hero">
            <div className="compare-hero-left">
              <div className="section-kicker">COMPARE ENGINE</div>

              <h1 className="compare-hero-title">{safeSymbols.join(" vs ")}</h1>

              <p className="compare-hero-sub">
                Deep comparison across performance, risk, valuation, correlation,
                and FirePulse AI conviction.
              </p>

              <div className="compare-hero-pills">
                <span className="fp-badge blue">Range: {range.toUpperCase()}</span>
                <span className="fp-badge green">{safeSymbols.length} Stocks</span>
                {leaderSymbol ? (
                  <span className="fp-badge">Leader: {leaderSymbol}</span>
                ) : null}
              </div>
            </div>

            <div className="compare-hero-right">
              <div className="compare-battle-stage">
                <div className="compare-battle-pill leader">
                  <span>Leading</span>
                  <strong>{leaderSymbol || "—"}</strong>
                </div>

                <div className="compare-battle-vs">VS</div>

                <div className="compare-battle-pill runner">
                  <span>Challenger</span>
                  <strong>{runnerUpSymbol || "—"}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="compare-final-verdict-bar">
            <div className="compare-final-verdict-kicker">FirePulse Verdict</div>
            <div className="compare-final-verdict-text">
              {leaderSymbol
                ? `${leaderSymbol} currently leads the comparison basket on relative strength.`
                : "Awaiting comparison leader."}
              {runnerUpSymbol
                ? ` ${runnerUpSymbol} remains the nearest challenger in the basket.`
                : ""}
            </div>
          </div>

          <CompareSummaryCards
            companies={safeData.companies}
            metricWinners={safeData.metric_winners}
            rankedSymbols={rankedSymbols}
            onAddToWatchlist={handleAddToWatchlist}
          />

          <div className="compare-main-grid">
            <div className="compare-main-left">
              <ComparePerformanceChart
                history={safeData.history}
                symbols={safeData.symbols}
                range={range}
                onRangeChange={setRange}
              />

              <CompareMetricsTable
                companies={safeData.companies}
                metricWinners={safeData.metric_winners}
              />
            </div>

            <div className="compare-main-right">
              <CompareInsightsPanel
                companies={safeData.companies}
                metricWinners={safeData.metric_winners}
              />

              <CompareCorrelationInsight
                symbols={safeData.correlation?.symbols || safeData.symbols}
                matrix={safeData.correlation?.matrix || []}
                windowDays={safeData.correlation?.window_days || 0}
              />
            </div>
          </div>

          <div className="compare-firepulse-wrap">
            <FirePulsePanel
              title="FirePulse Compare Intelligence"
              subtitle="AI-powered stock comparison insights"
              summary={{}}
              symbol=""
              compareSymbols={safeSymbols.slice(0, 2)}
            />
          </div>
        </>
      )}
    </div>
  );
}

export default ComparePage;