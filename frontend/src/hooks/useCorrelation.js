import { useEffect, useMemo, useState } from "react";
import { getCorrelation } from "../api/stocks";

const CORRELATION_TTL_MS = 15 * 60 * 1000;
const correlationCache = new Map();
const correlationInflight = new Map();

function now() {
  return Date.now();
}

function isFresh(entry, ttlMs) {
  return entry && now() - entry.ts < ttlMs;
}

function normalizeTickers(tickers = []) {
  return [...new Set((tickers || []).map((t) => String(t || "").trim().toUpperCase()).filter(Boolean))];
}

function makeKey(tickers, range) {
  return `${tickers.join(",")}|${range}`;
}

async function fetchCorrelationCached(key, tickers, range) {
  const cached = correlationCache.get(key);
  if (isFresh(cached, CORRELATION_TTL_MS)) {
    return cached.data;
  }

  if (correlationInflight.has(key)) {
    return correlationInflight.get(key);
  }

  const request = getCorrelation(tickers, range)
    .then((result) => {
      correlationCache.set(key, { data: result, ts: now() });
      return result;
    })
    .finally(() => {
      correlationInflight.delete(key);
    });

  correlationInflight.set(key, request);
  return request;
}

function useCorrelation(tickers, range = "6mo") {
  const normalizedTickers = useMemo(() => normalizeTickers(tickers), [JSON.stringify(tickers)]);
  const key = useMemo(() => makeKey(normalizedTickers, range), [normalizedTickers, range]);
  const cached = normalizedTickers.length >= 2 ? correlationCache.get(key) : null;

  const [data, setData] = useState(cached?.data || null);
  const [loading, setLoading] = useState(Boolean(normalizedTickers.length >= 2 && !cached));
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadCorrelation() {
      if (normalizedTickers.length < 2) {
        setData(null);
        setLoading(false);
        setError("");
        return;
      }

      const cachedEntry = correlationCache.get(key);
      if (cachedEntry) {
        setData(cachedEntry.data);
        setLoading(false);
        setError("");
        if (isFresh(cachedEntry, CORRELATION_TTL_MS)) {
          return;
        }
      } else {
        setLoading(true);
      }

      try {
        const result = await fetchCorrelationCached(key, normalizedTickers, range);
        if (!ignore) {
          setData(result);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load correlation");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadCorrelation();

    return () => {
      ignore = true;
    };
  }, [key, range, normalizedTickers]);

  return { data, loading, error };
}

export default useCorrelation;
