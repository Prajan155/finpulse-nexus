import { useEffect, useMemo, useState } from "react";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

function sanitizePositions(positions = []) {
  return positions
    .map((item) => ({
      symbol: String(item.symbol || "").toUpperCase().trim(),
      quantity: Number(item.quantity) || 0,
      average_price: Number(item.average_price) || 0,
    }))
    .filter((item) => item.symbol && item.quantity > 0);
}

function usePortfolioPerformance(positions) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const normalizedPositions = useMemo(
    () => sanitizePositions(positions),
    [positions]
  );

  useEffect(() => {
    if (!normalizedPositions.length) {
      setData(null);
      setError("");
      return;
    }

    const fetchPerformance = async () => {
      try {
        setLoading(true);
        setError("");

        const payload = {
          positions: normalizedPositions.map((p) => ({
            symbol: p.symbol,
            quantity: p.quantity,
            average_price: p.average_price,
            shares: p.quantity,
            avg_buy_price: p.average_price,
          })),
        };

        const response = await axios.post(
          `${API_BASE_URL}/api/portfolio/performance`,
          payload
        );

        setData(response.data);
      } catch (err) {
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
  }, [normalizedPositions]);

  return { data, loading, error };
}

export default usePortfolioPerformance;