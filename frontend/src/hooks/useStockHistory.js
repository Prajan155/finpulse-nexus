import { useEffect, useMemo, useState } from "react";
import { getHistory, getQuote} from "../api/stocks";

const HISTORY_TTL_MS = 5 * 60 * 1000;
const historyCache = new Map();
const historyInflight = new Map();

function now() {
  return Date.now();
}

function isFresh(entry, ttlMs) {
  return entry && now() - entry.ts < ttlMs;
}

function makeKey(symbol, interval, range) {
  return [String(symbol || "").trim().toUpperCase(), interval, range].join("|");
}

function normalizeHistoryPayload(result) {
  if (!result) return { points: [] };

  if (Array.isArray(result)) {
    return { points: result };
  }

  if (Array.isArray(result.points)) {
    return { ...result, points: result.points };
  }

  if (Array.isArray(result.candles)) {
    return {
      ...result,
      points: result.candles.map((candle) => ({
        date: candle.t,
        open: candle.o,
        high: candle.h,
        low: candle.l,
        close: candle.c,
        volume: candle.v,
      })),
    };
  }

  return { ...result, points: [] };
}

async function attachLivePrice(symbol, normalizedResult) {
  try {
    const quote = await getQuote(symbol);
    const latestPrice = Number(quote?.price);

    if (!Number.isFinite(latestPrice) || latestPrice === 0) return normalizedResult;

    const basePoints = Array.isArray(normalizedResult?.points)
      ? normalizedResult.points
      : [];

    if (!basePoints.length) return normalizedResult;

    const nowIso = new Date().toISOString();

    const appendedPoints = [
      ...basePoints,
      {
        ...basePoints[basePoints.length - 1],
        date: nowIso,
        close: latestPrice,
      },
    ];

    return {
      ...normalizedResult,
      points: appendedPoints,
    };
  } catch {
    return normalizedResult;
  }
}

async function fetchHistoryCached(key, symbol, interval, range) {
  const cached = historyCache.get(key);
  if (isFresh(cached, HISTORY_TTL_MS)) {
    return cached.data;
  }

  if (historyInflight.has(key)) {
    return historyInflight.get(key);
  }

  const request = getHistory(symbol, interval, range)
    .then((result) => {
      historyCache.set(key, { data: result, ts: now() });
      return result;
    })
    .finally(() => {
      historyInflight.delete(key);
    });

  historyInflight.set(key, request);
  return request;
}

function useStockHistory(symbol, interval = "1d", range = "6mo") {
  const normalizedSymbol = String(symbol || "").trim().toUpperCase();
  const key = useMemo(() => makeKey(normalizedSymbol, interval, range), [normalizedSymbol, interval, range]);
  const cached = normalizedSymbol ? historyCache.get(key) : null;

  const [data, setData] = useState(cached?.data || null);
  const [loading, setLoading] = useState(Boolean(normalizedSymbol && !cached));
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadHistory() {
      if (!normalizedSymbol) {
        setLoading(false);
        setError("");
        return;
      }

      const cachedEntry = historyCache.get(key);
      if (cachedEntry) {
        setData(cachedEntry.data);
        setLoading(false);
        setError("");
        if (isFresh(cachedEntry, HISTORY_TTL_MS)) {
          return;
        }
      } else {
        setLoading(true);
      }

      try {
        const result = await fetchHistoryCached(key, normalizedSymbol, interval, range);
        const normalizedResult = normalizeHistoryPayload(result);
        const liveAlignedResult = await attachLivePrice(normalizedSymbol, normalizedResult);
        if (!ignore) {
          setData(liveAlignedResult);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load history");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      ignore = true;
    };
  }, [normalizedSymbol, interval, range, key]);

  return { data, loading, error };
}

export default useStockHistory;
