import { useEffect, useMemo, useState, useCallback } from "react";
import { getQuote } from "../api/stocks";

function toNumber(value) {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeQuote(data) {
  return {
    ...data,
    symbol: data?.symbol ?? null,
    name: data?.name ?? null,
    exchange: data?.exchange ?? null,
    market: data?.market ?? null,
    currency: data?.currency ?? null,
    price: toNumber(data?.price ?? data?.current_price ?? data?.c),
    change: toNumber(data?.change ?? data?.d),
    changePercent: toNumber(
      data?.changePercent ?? data?.change_percent ?? data?.dp
    ),
    marketState: data?.marketState ?? data?.market_state ?? null,
    asOf: data?.asOf ?? data?.as_of ?? null,
  };
}

function getQuoteCacheKey(symbol) {
  return `finpulse_quote_${String(symbol || "").trim().toUpperCase()}`;
}

export default function useStockQuote(symbol) {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const safeSymbol = useMemo(() => (symbol || "").trim(), [symbol]);
  const cacheKey = useMemo(() => getQuoteCacheKey(safeSymbol), [safeSymbol]);

  useEffect(() => {
    if (!safeSymbol) return;

    try {
      const cached = localStorage.getItem(cacheKey);
      if (!cached) return;

      const parsed = JSON.parse(cached);
      const normalized = normalizeQuote(parsed);

      if (normalized) {
        setQuote((prev) => prev || normalized);
        setLastUpdated(normalized?.asOf || new Date().toISOString());
      }
    } catch {
      // ignore broken cache
    }
  }, [safeSymbol, cacheKey]);

  const fetchQuote = useCallback(async () => {
    if (!safeSymbol) {
      setQuote(null);
      setError("");
      setLastUpdated(null);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getQuote(safeSymbol);
      const normalized = normalizeQuote(data);

      try {
        localStorage.setItem(cacheKey, JSON.stringify(normalized));
      } catch {
        // ignore localStorage write failure
      }

      console.log("QUOTE API RESPONSE:", data);
      console.log("NORMALIZED QUOTE:", normalized);

      setQuote(normalized);
      setLastUpdated(normalized?.asOf || new Date().toISOString());
    } catch (err) {
      console.error("Failed to load quote:", err);
      setError(err?.message || "Failed to load quote");
    } finally {
      setLoading(false);
    }
  }, [safeSymbol, cacheKey]);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  useEffect(() => {
    if (!safeSymbol) return undefined;

    const intervalId = window.setInterval(() => {
      fetchQuote();
    }, 15000);

    return () => window.clearInterval(intervalId);
  }, [safeSymbol, fetchQuote]);

  return {
    quote,
    loading,
    error,
    lastUpdated,
    refetch: fetchQuote,
  };
}