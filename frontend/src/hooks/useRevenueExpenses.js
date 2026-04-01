import { useEffect, useMemo, useState } from "react";
import { getRevenueExpenses } from "../api/stocks";

const REVENUE_TTL_MS = 6 * 60 * 60 * 1000;
const revenueCache = new Map();
const revenueInflight = new Map();

function now() {
  return Date.now();
}

function isFresh(entry, ttlMs) {
  return entry && now() - entry.ts < ttlMs;
}

function makeKey(symbol, frequency) {
  return [String(symbol || "").trim().toUpperCase(), frequency].join("|");
}

async function fetchRevenueCached(key, symbol, frequency) {
  const cached = revenueCache.get(key);
  if (isFresh(cached, REVENUE_TTL_MS)) {
    return cached.data;
  }

  if (revenueInflight.has(key)) {
    return revenueInflight.get(key);
  }

  const request = getRevenueExpenses(symbol, frequency)
    .then((result) => {
      revenueCache.set(key, { data: result, ts: now() });
      return result;
    })
    .finally(() => {
      revenueInflight.delete(key);
    });

  revenueInflight.set(key, request);
  return request;
}

function useRevenueExpenses(symbol, frequency = "quarterly") {
  const normalizedSymbol = String(symbol || "").trim().toUpperCase();
  const key = useMemo(() => makeKey(normalizedSymbol, frequency), [normalizedSymbol, frequency]);
  const cached = normalizedSymbol ? revenueCache.get(key) : null;

  const [data, setData] = useState(cached?.data || null);
  const [loading, setLoading] = useState(Boolean(normalizedSymbol && !cached));
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadRevenueExpenses() {
      if (!normalizedSymbol) {
        setData(null);
        setLoading(false);
        setError("");
        return;
      }

      const cachedEntry = revenueCache.get(key);
      if (cachedEntry) {
        setData(cachedEntry.data);
        setLoading(false);
        setError("");
        if (isFresh(cachedEntry, REVENUE_TTL_MS)) {
          return;
        }
      } else {
        setLoading(true);
      }

      try {
        const result = await fetchRevenueCached(key, normalizedSymbol, frequency);
        if (!ignore) {
          setData(result);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load revenue and expenses");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadRevenueExpenses();

    return () => {
      ignore = true;
    };
  }, [normalizedSymbol, frequency, key]);

  return { data, loading, error };
}

export default useRevenueExpenses;
