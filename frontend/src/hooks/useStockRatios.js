import { useEffect, useState } from "react";
import { getRatios } from "../api/stocks";

const RATIOS_TTL_MS = 5 * 60 * 1000;
const ratiosCache = new Map();
const ratiosInflight = new Map();

function now() {
  return Date.now();
}

function isFresh(entry) {
  return entry && now() - entry.ts < RATIOS_TTL_MS;
}

function toNumberOrNull(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" && value.trim() === "") return null;

  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function normalizeRatios(data) {
  if (!data) return null;

  return {
    ...data,
    market_cap: toNumberOrNull(data.market_cap),
    pe_ttm: toNumberOrNull(data.pe_ttm),
    pb: toNumberOrNull(data.pb),
    ps_ttm: toNumberOrNull(data.ps_ttm),
    dividend_yield: toNumberOrNull(data.dividend_yield),
    beta: toNumberOrNull(data.beta),
    profit_margin: toNumberOrNull(data.profit_margin),
    operating_margin: toNumberOrNull(data.operating_margin),
    roe: toNumberOrNull(data.roe),
    roa: toNumberOrNull(data.roa),
    debt_to_equity: toNumberOrNull(data.debt_to_equity),
    current_ratio: toNumberOrNull(data.current_ratio),
    quick_ratio: toNumberOrNull(data.quick_ratio),
  };
}

async function fetchRatiosCached(symbol, forceFresh = false) {
  const key = String(symbol || "").trim().toUpperCase();
  if (!key) return null;

  const cached = ratiosCache.get(key);
  if (!forceFresh && isFresh(cached)) {
    return cached.data;
  }

  if (!forceFresh && ratiosInflight.has(key)) {
    return ratiosInflight.get(key);
  }

  const request = getRatios(key)
    .then((result) => {
      const normalized = normalizeRatios(result);
      ratiosCache.set(key, { data: normalized, ts: now() });
      return normalized;
    })
    .finally(() => {
      ratiosInflight.delete(key);
    });

  ratiosInflight.set(key, request);
  return request;
}

function useStockRatios(symbol) {
  const normalizedSymbol = String(symbol || "").trim().toUpperCase();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(normalizedSymbol));
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadRatios() {
      if (!normalizedSymbol) {
        setData(null);
        setLoading(false);
        setError("");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const result = await fetchRatiosCached(normalizedSymbol, true);
        console.log("FINAL NORMALIZED RATIOS:", result);

        if (!ignore) {
          setData(result);
        }
      } catch (err) {
        if (!ignore) {
          setError(err?.message || "Failed to load ratios");
          setData(null);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadRatios();

    return () => {
      ignore = true;
    };
  }, [normalizedSymbol]);

  return { data, loading, error };
}

export default useStockRatios;