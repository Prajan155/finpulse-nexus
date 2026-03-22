import { useCallback, useEffect, useState } from "react";
import {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
} from "../services/watchlistService";

function normalizeWatchlist(data) {
  if (!Array.isArray(data)) return [];

  return data.map((item, index) => ({
    id: item.id ?? `${item.symbol}-${index}`,
    symbol: item.symbol ?? "",
    addedAt: item.added_at ?? item.addedAt ?? null,
  }));
}

function getErrorMessage(error, fallback) {
  return (
    error?.response?.data?.detail ||
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
}

function useWatchlist() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState("");

  const fetchWatchlist = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getWatchlist();
      setData(normalizeWatchlist(response));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load watchlist"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  const addSymbol = useCallback(async (symbol) => {
    const cleanedSymbol = symbol?.trim().toUpperCase();

    if (!cleanedSymbol) return;

    setMutating(true);
    setError("");

    try {
      await addToWatchlist(cleanedSymbol);
      const refreshed = await getWatchlist();
      setData(normalizeWatchlist(refreshed));
      return { ok: true };
    } catch (err) {
      const message = getErrorMessage(err, "Failed to add symbol");
      setError(message);
      return { ok: false, message };
    } finally {
      setMutating(false);
    }
  }, []);

  const removeSymbol = useCallback(async (symbol) => {
    const cleanedSymbol = symbol?.trim().toUpperCase();

    if (!cleanedSymbol) return;

    setMutating(true);
    setError("");

    try {
      await removeFromWatchlist(cleanedSymbol);
      setData((prev) => prev.filter((item) => item.symbol !== cleanedSymbol));
      return { ok: true };
    } catch (err) {
      const message = getErrorMessage(err, "Failed to remove symbol");
      setError(message);
      return { ok: false, message };
    } finally {
      setMutating(false);
    }
  }, []);

  return {
    data,
    loading,
    mutating,
    error,
    refresh: fetchWatchlist,
    addSymbol,
    removeSymbol,
  };
}

export default useWatchlist;