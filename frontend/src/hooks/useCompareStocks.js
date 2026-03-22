import { useEffect, useMemo, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

function normalizeSymbols(symbols = []) {
  return [...new Set(symbols.map((s) => String(s || "").trim().toUpperCase()).filter(Boolean))].slice(0, 4);
}

function useCompareStocks(symbols = [], range = "6mo") {
  const normalizedSymbols = useMemo(() => normalizeSymbols(symbols), [symbols]);

  const [data, setData] = useState({
    symbols: [],
    companies: [],
    history: [],
    metric_winners: {},
    correlation: {
      symbols: [],
      matrix: [],
      window_days: 0,
    },
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (normalizedSymbols.length < 2) {
      setData({
        symbols: normalizedSymbols,
        companies: [],
        history: [],
        metric_winners: {},
        correlation: {
          symbols: normalizedSymbols,
          matrix: [],
          window_days: 0,
        },
      });
      setError("");
      setLoading(false);
      return;
    }

    let ignore = false;

    async function fetchCompare() {
      try {
        setLoading(true);
        setError("");

        const compareQuery = new URLSearchParams({
          symbols: normalizedSymbols.join(","),
          range,
        });

        const correlationQuery = new URLSearchParams({
          tickers: normalizedSymbols.join(","),
          range,
        });

        const [compareResponse, correlationResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/stocks/compare?${compareQuery.toString()}`),
          fetch(`${API_BASE_URL}/correlation?${correlationQuery.toString()}`),
        ]);

        const compareResult = await compareResponse.json();
        const correlationResult = await correlationResponse.json();

        if (!compareResponse.ok) {
          throw new Error(compareResult?.detail || "Failed to load compare data");
        }

        if (!correlationResponse.ok) {
          throw new Error(correlationResult?.detail || "Failed to load correlation data");
        }

        if (!ignore) {
          setData({
            symbols: compareResult.symbols || [],
            companies: compareResult.companies || [],
            history: compareResult.history || [],
            metric_winners: compareResult.metric_winners || {},
            correlation: {
              symbols: correlationResult.symbols || normalizedSymbols,
              matrix: correlationResult.matrix || [],
              window_days: correlationResult.window_days || 0,
            },
          });
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Something went wrong while loading compare data");
          setData({
            symbols: normalizedSymbols,
            companies: [],
            history: [],
            metric_winners: {},
            correlation: {
              symbols: normalizedSymbols,
              matrix: [],
              window_days: 0,
            },
          });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchCompare();

    return () => {
      ignore = true;
    };
  }, [normalizedSymbols, range]);

  return {
    data,
    loading,
    error,
  };
}

export default useCompareStocks;