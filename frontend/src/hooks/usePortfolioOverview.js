import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
const OVERVIEW_TTL_MS = 60 * 1000;
const overviewCache = new Map();

function normalizePositions(positions = []) {
  return positions
    .map((p) => ({
      symbol: String(p.symbol || "").toUpperCase().trim(),
      quantity: Number(p.quantity) || 0,
      average_price: Number(p.average_price) || 0,
    }))
    .filter((p) => p.symbol && p.quantity > 0)
    .sort((a, b) => a.symbol.localeCompare(b.symbol));
}

function buildPayload(validPositions) {
  return {
    positions: validPositions.map((p) => ({
      symbol: p.symbol,
      quantity: p.quantity,
      average_price: p.average_price,
      shares: p.quantity,
      avg_buy_price: p.average_price,
    })),
  };
}

function getPortfolioOverviewCacheKey(requestKey) {
  return `finpulse_portfolio_overview_${requestKey}`;
}

function usePortfolioOverview(positions) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef(null);

  const validPositions = useMemo(() => normalizePositions(positions), [positions]);
  const requestKey = useMemo(
    () => JSON.stringify(validPositions),
    [validPositions]
  );
  const localCacheKey = useMemo(() => getPortfolioOverviewCacheKey(requestKey),[requestKey]);

  useEffect(() => {
    if (!validPositions.length) return;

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
  }, [validPositions, localCacheKey]);

  useEffect(() => {
    if (!validPositions.length) {
      setData(null);
      setError("");
      return;
    }

    const cached = overviewCache.get(requestKey);
    const now = Date.now();

    if (cached && now - cached.timestamp < OVERVIEW_TTL_MS) {
      setData(cached.data);
      setError("");
      setLoading(false);
      return;
    }

    const fetchOverview = async () => {
      try {
        abortRef.current?.abort?.();
        const controller = new AbortController();
        abortRef.current = controller;

        setLoading(true);
        setError("");

        const payload = buildPayload(validPositions);

        const response = await axios.post(
          `${API_BASE_URL}/api/portfolio/overview`,
          payload,
          { signal: controller.signal }
        );

        overviewCache.set(requestKey, {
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

        console.error("Portfolio overview fetch error:", err);
        console.error("Portfolio overview response data:", err?.response?.data);

        setError(
          err?.response?.data?.detail
            ? JSON.stringify(err.response.data.detail)
            : "Failed to load portfolio risk overview."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();

    const interval = setInterval(() => {
      fetchOverview();
    }, 30000);

    return () => {
      abortRef.current?.abort?.();
      window.clearInterval(interval);
    };
  }, [requestKey, validPositions]);

  return { data, loading, error };
}

export default usePortfolioOverview;