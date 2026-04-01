import { useEffect, useMemo, useState, useCallback } from "react";
import { getQuote } from "../api/stocks";

function normalizeQuote(data) {
  const rawChange = data?.change;
  const rawChangePercent = data?.changePercent;

  const parsedChange =
    rawChange !== undefined && rawChange !== null && !Number.isNaN(Number(rawChange))
      ? Number(rawChange)
      : null;

  const parsedChangePercent =
    rawChangePercent !== undefined &&
    rawChangePercent !== null &&
    !Number.isNaN(Number(rawChangePercent))
      ? Number(rawChangePercent)
      : null;

  return {
    ...data,
    price:
      data?.price !== undefined && data?.price !== null && !Number.isNaN(Number(data.price))
        ? Number(data.price)
        : null,
    change: parsedChange,
    changePercent:
      parsedChangePercent !== null
        ? Number(parsedChangePercent)
        : null,
  };
}

function getQuoteCacheKey(symbol) {
  return `finpulse_quote_${String(symbol || "").trim().toUpperCase()}`;
}

export default function useStockQuote(symbol) {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null); // 🔥 NEW

  const safeSymbol = useMemo(() => (symbol || "").trim(), [symbol]);
  const cacheKey = useMemo(() => getQuoteCacheKey(safeSymbol), [safeSymbol]);

  // 🔥 Load cached instantly
  useEffect(() => {
    if (!safeSymbol) return;

    try {
      const cached = localStorage.getItem(cacheKey);
      if (!cached) return;

      const parsed = JSON.parse(cached);
      const normalized = normalizeQuote(parsed);

      if (normalized) {
        setQuote((prev) => prev || normalized);
      }
    } catch {
      // ignore broken cache
    }
  }, [safeSymbol, cacheKey]);

  const fetchQuote = useCallback(async () => {
    if (!safeSymbol) {
      setError("");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getQuote(safeSymbol);
      const normalized = normalizeQuote(data);

      // 🔥 Cache
      try {
        localStorage.setItem(cacheKey, JSON.stringify(normalized));
      } catch {}

      console.log("QUOTE API RESPONSE:", data);
      console.log("NORMALIZED QUOTE:", normalized);

      setQuote(normalized);

      // 🔥 NEW: update timestamp
      setLastUpdated(new Date().toISOString());

    } catch (err) {
      console.error("Failed to load quote:", err);
      setError(err?.message || "Failed to load quote");

      // ❌ DO NOT clear quote → prevents flicker
    } finally {
      setLoading(false);
    }
  }, [safeSymbol, cacheKey]);

  // initial fetch
  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  // 🔥 auto refresh
  useEffect(() => {
    if (!safeSymbol) return undefined;

    const interval = window.setInterval(() => {
      fetchQuote();
    }, 15000);

    return () => window.clearInterval(interval);
  }, [safeSymbol, fetchQuote]);

  return {
    quote,
    loading,
    error,
    lastUpdated, // 🔥 EXPOSED
    refetch: fetchQuote,
  };
}