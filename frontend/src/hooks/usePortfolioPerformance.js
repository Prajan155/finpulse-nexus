import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
const PERFORMANCE_TTL_MS = 60 * 1000;
const performanceCache = new Map();

function sanitizePositions(positions = []) {
  return positions
    .map((item) => ({
      symbol: String(item.symbol || "").toUpperCase().trim(),
      quantity: Number(item.quantity) || 0,
      average_price: Number(item.average_price) || 0,
    }))
    .filter((item) => item.symbol && item.quantity > 0)
    .sort((a, b) => a.symbol.localeCompare(b.symbol));
}

function buildPayload(normalizedPositions) {
  return {
    positions: normalizedPositions.map((p) => ({
      symbol: p.symbol,
      quantity: p.quantity,
      average_price: p.average_price,
      shares: p.quantity,
      avg_buy_price: p.average_price,
    })),
  };
}

function getPortfolioPerformanceCacheKey(requestKey) {
  return `finpulse_portfolio_performance_${requestKey}`;
}

function usePortfolioPerformance(positions) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef(null);

  const normalizedPositions = useMemo(
    () => sanitizePositions(positions),
    [positions]
  );

  const requestKey = useMemo(
    () => JSON.stringify(normalizedPositions),
    [normalizedPositions]
  );

  const localCacheKey = useMemo(
    () => getPortfolioPerformanceCacheKey(requestKey),
    [requestKey]
  );

  useEffect(() => {

    if (!normalizedPositions.length) return;

    try {
      const cached = localStorage.getItem(localCacheKey);
      if (!cached) return;

      const parsed = JSON.parse(cached);
      if (parsed) {
        setData((prev) => prev || parsed);
        setError("");
      }
    } catch {
      // ignore broken cache
    }
  }, [normalizedPositions, localCacheKey]);

  useEffect(() => {
    if (!normalizedPositions.length) {
      setData(null);
      setError("");
      return;
    }

    const cached = performanceCache.get(requestKey);
    const now = Date.now();

    if (cached && now - cached.timestamp < PERFORMANCE_TTL_MS) {
      setData(cached.data);
      setError("");
      setLoading(false);
      return;
    }

    const fetchPerformance = async () => {
      try {
        abortRef.current?.abort?.();
        const controller = new AbortController();
        abortRef.current = controller;

        setLoading(true);
        setError("");

        const payload = buildPayload(normalizedPositions);

        const response = await axios.post(
          `${API_BASE_URL}/api/portfolio/performance`,
          payload,
          { signal: controller.signal }
        );

        performanceCache.set(requestKey, {
          data: response.data,
          timestamp: Date.now(),
        });

        try {
          localStorage.setItem(localCacheKey, JSON.stringify(response.data));
        } catch {
          // ignore storage failures
        }

        setData(response.data);
      } catch (err) {
        if (
          err?.name === "CanceledError" ||
          err?.code === "ERR_CANCELED" ||
          axios.isCancel?.(err)
        ) {
          return;
        }

        console.error("Portfolio performance fetch error:", err);
        setError(
          err?.response?.data?.detail
            ? JSON.stringify(err.response.data.detail)
            : "Failed to load portfolio performance."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPerformance();

    const interval = window.setInterval(() => {
      fetchPerformance();
    }, 30000);

    return () => {
      abortRef.current?.abort?.();
      window.clearInterval(interval);
    };
  }, [requestKey, normalizedPositions]);

  return { data, loading, error };
}

export default usePortfolioPerformance;