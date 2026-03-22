import { useMemo, useState } from "react";
import useCompareStocks from "../hooks/useCompareStocks";
import useWatchlist from "../hooks/useWatchlist";
import CompareSelectorBar from "../components/compare/CompareSelectorBar";
import CompareSummaryCards from "../components/compare/CompareSummaryCards";
import CompareMetricsTable from "../components/compare/CompareMetricsTable";
import ComparePerformanceChart from "../components/compare/ComparePerformanceChart";
import CompareInsightsPanel from "../components/compare/CompareInsightsPanel";
import CompareCorrelationInsight from "../components/compare/CompareCorrelationInsights";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorMessage from "../components/common/ErrorMessage";
import Toast from "../components/common/Toast";

function ComparePage() {
  const [compareSymbols, setCompareSymbols] = useState([]);
  const [range, setRange] = useState("3M");
  const [toast, setToast] = useState(null);

  const { addSymbol } = useWatchlist();

  const backendRange = useMemo(() => {
    const map = {
      "1M": "1mo",
      "3M": "3mo",
      "6M": "6mo",
      "1Y": "1y",
    };

    return map[range] || "3mo";
  }, [range]);

  const safeSymbols = useMemo(() => {
    return [
      ...new Set(
        compareSymbols
          .map((symbol) => String(symbol || "").trim().toUpperCase())
          .filter(Boolean)
      ),
    ].slice(0, 4);
  }, [compareSymbols]);

  const { data, loading, error } = useCompareStocks(safeSymbols, backendRange);

  const safeData = {
    companies: data?.companies || [],
    metric_winners: data?.metric_winners || {},
    history: data?.history || [],
    symbols: data?.symbols || safeSymbols,
    correlation: data?.correlation || {},
  };

  const handleAddToWatchlist = async (symbol) => {
    if (!symbol) return;

    try {
      await addSymbol(symbol);
      setToast({
        type: "success",
        message: `${symbol} added to watchlist`,
      });
    } catch (err) {
      console.error("Failed to add symbol to watchlist:", err);
      setToast({
        type: "error",
        message: `Failed to add ${symbol}`,
      });
    }
  };

  return (
    <div className="compare-page compare-page-premium">
      {toast ? (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      ) : null}

      <section className="page-header premium-page-header">
        <div>
          <p className="dashboard-kicker">COMPARATIVE INTELLIGENCE</p>
          <h1 className="page-title">Compare Stocks</h1>
          <p className="page-subtitle">
            Cross-analyze valuation, performance, correlation, and AI conviction
          </p>
        </div>
      </section>

      <CompareSelectorBar
        symbols={safeSymbols}
        setSymbols={setCompareSymbols}
        range={range}
        setRange={setRange}
      />

      {!safeSymbols.length ? (
        <div className="compare-empty-state">
          <div className="empty-icon">◉</div>
          <h2>Start Comparing Stocks</h2>
          <p>
            Add up to 4 stocks to unlock deep insights, performance tracking,
            and AI analysis.
          </p>

          <div className="empty-hints">
            <span>• Compare valuation, profitability &amp; risk</span>
            <span>• Track relative performance</span>
            <span>• Get FirePulse-powered insights</span>
          </div>
        </div>
      ) : null}

      {safeSymbols.length > 0 && loading ? (
        <LoadingSpinner text="Loading comparison workspace..." />
      ) : null}

      {safeSymbols.length > 0 && error ? (
        <ErrorMessage message={error} />
      ) : null}

      {safeSymbols.length > 0 && !loading && !error ? (
        <>
          <CompareSummaryCards
            companies={safeData.companies}
            metricWinners={safeData.metric_winners}
            onAddToWatchlist={handleAddToWatchlist}
          />

          <CompareCorrelationInsight
            symbols={safeData.correlation?.symbols || safeData.symbols}
            matrix={safeData.correlation?.matrix || []}
            windowDays={safeData.correlation?.window_days || 0}
          />

          <div className="compare-grid-two premium-compare-grid">
            <ComparePerformanceChart
              history={safeData.history}
              symbols={safeData.symbols}
              range={range}
              onRangeChange={setRange}
            />

            <CompareInsightsPanel
              companies={safeData.companies}
              metricWinners={safeData.metric_winners}
            />
          </div>

          <CompareMetricsTable
            companies={safeData.companies}
            metricWinners={safeData.metric_winners}
          />
        </>
      ) : null}
    </div>
  );
}

export default ComparePage;