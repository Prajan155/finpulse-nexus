import { useEffect, useState } from "react";
import { getLongRangeForecast } from "../api/stocks";

const FORECAST_TTL_MS = 20 * 60 * 1000;
const forecastCache = new Map();
const forecastInflight = new Map();

function now() {
  return Date.now();
}

function isFresh(entry, ttlMs) {
  return entry && now() - entry.ts < ttlMs;
}

async function fetchForecastCached(symbol) {
  const key = String(symbol || "").trim().toUpperCase();
  if (!key) return null;

  const cached = forecastCache.get(key);
  if (isFresh(cached, FORECAST_TTL_MS)) {
    return cached.data;
  }

  if (forecastInflight.has(key)) {
    return forecastInflight.get(key);
  }

  const request = getLongRangeForecast(key)
    .then((result) => {
      forecastCache.set(key, { data: result, ts: now() });
      return result;
    })
    .finally(() => {
      forecastInflight.delete(key);
    });

  forecastInflight.set(key, request);
  return request;
}

function useForecast(symbol) {
  const normalizedSymbol = String(symbol || "").trim().toUpperCase();
  const cached = normalizedSymbol ? forecastCache.get(normalizedSymbol) : null;

  const [data, setData] = useState(cached?.data || null);
  const [loading, setLoading] = useState(Boolean(normalizedSymbol && !cached));
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadForecast() {
      if (!normalizedSymbol) {
        setData(null);
        setLoading(false);
        setError("");
        return;
      }

      const cachedEntry = forecastCache.get(normalizedSymbol);
      if (cachedEntry) {
        setData(cachedEntry.data);
        setLoading(false);
        setError("");
        if (isFresh(cachedEntry, FORECAST_TTL_MS)) {
          return;
        }
      } else {
        setLoading(true);
      }

      try {
        const result = await fetchForecastCached(normalizedSymbol);
        if (!ignore) {
          setData(result);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load forecast");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadForecast();

    return () => {
      ignore = true;
    };
  }, [normalizedSymbol]);

  return { data, loading, error };
}

export default useForecast;
