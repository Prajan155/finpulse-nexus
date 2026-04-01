import { useEffect, useState } from "react";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
const OVERVIEW_TTL_MS = 10 * 60 * 1000;
const overviewCache = new Map();
const overviewInflight = new Map();

function now() {
  return Date.now();
}

function isFresh(entry, ttlMs) {
  return entry && now() - entry.ts < ttlMs;
}

async function fetchOverviewCached(symbol) {
  const key = String(symbol || "").trim().toUpperCase();
  if (!key) return null;

  const cached = overviewCache.get(key);
  if (isFresh(cached, OVERVIEW_TTL_MS)) {
    return cached.data;
  }

  if (overviewInflight.has(key)) {
    return overviewInflight.get(key);
  }

  const request = axios
    .get(`${API_BASE_URL}/stocks/${key}/overview`)
    .then((res) => {
      overviewCache.set(key, { data: res.data, ts: now() });
      return res.data;
    })
    .finally(() => {
      overviewInflight.delete(key);
    });

  overviewInflight.set(key, request);
  return request;
}

export default function useStockOverview(symbol) {
  const normalizedSymbol = String(symbol || "").trim().toUpperCase();
  const cached = normalizedSymbol ? overviewCache.get(normalizedSymbol) : null;

  const [data, setData] = useState(cached?.data || null);
  const [loading, setLoading] = useState(Boolean(normalizedSymbol && !cached));
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function loadOverview() {
      if (!normalizedSymbol) {
        setData(null);
        setLoading(false);
        setError(null);
        return;
      }

      const cachedEntry = overviewCache.get(normalizedSymbol);
      if (cachedEntry) {
        setData(cachedEntry.data);
        setLoading(false);
        setError(null);
        if (isFresh(cachedEntry, OVERVIEW_TTL_MS)) {
          return;
        }
      } else {
        setLoading(true);
      }

      try {
        const result = await fetchOverviewCached(normalizedSymbol);
        if (!ignore) {
          setData(result);
          setError(null);
        }
      } catch {
        if (!ignore) {
          setError("Failed to load stock overview");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadOverview();

    return () => {
      ignore = true;
    };
  }, [normalizedSymbol]);

  return { data, loading, error };
}
