import { useEffect, useState } from "react";
import { getRecommendation } from "../api/stocks";

const RECOMMENDATION_TTL_MS = 10 * 60 * 1000;
const recommendationCache = new Map();
const recommendationInflight = new Map();

function now() {
  return Date.now();
}

function isFresh(entry, ttlMs) {
  return entry && now() - entry.ts < ttlMs;
}

async function fetchRecommendationCached(symbol) {
  const key = String(symbol || "").trim().toUpperCase();
  if (!key) return null;

  const cached = recommendationCache.get(key);
  if (isFresh(cached, RECOMMENDATION_TTL_MS)) {
    return cached.data;
  }

  if (recommendationInflight.has(key)) {
    return recommendationInflight.get(key);
  }

  const request = getRecommendation(key)
    .then((result) => {
      recommendationCache.set(key, { data: result, ts: now() });
      return result;
    })
    .finally(() => {
      recommendationInflight.delete(key);
    });

  recommendationInflight.set(key, request);
  return request;
}

function useRecommendation(symbol) {
  const normalizedSymbol = String(symbol || "").trim().toUpperCase();
  const cached = normalizedSymbol ? recommendationCache.get(normalizedSymbol) : null;

  const [data, setData] = useState(cached?.data || null);
  const [loading, setLoading] = useState(Boolean(normalizedSymbol && !cached));
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadRecommendation() {
      if (!normalizedSymbol) {
        setData(null);
        setLoading(false);
        setError("");
        return;
      }

      const cachedEntry = recommendationCache.get(normalizedSymbol);
      if (cachedEntry) {
        setData(cachedEntry.data);
        setLoading(false);
        setError("");
        if (isFresh(cachedEntry, RECOMMENDATION_TTL_MS)) {
          return;
        }
      } else {
        setLoading(true);
      }

      try {
        const result = await fetchRecommendationCached(normalizedSymbol);
        if (!ignore) {
          setData(result);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load recommendation");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadRecommendation();

    return () => {
      ignore = true;
    };
  }, [normalizedSymbol]);

  return { data, loading, error };
}

export default useRecommendation;
