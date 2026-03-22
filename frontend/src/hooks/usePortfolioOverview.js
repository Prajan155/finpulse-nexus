import { useEffect, useMemo, useState } from "react";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

function usePortfolioOverview(positions) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const validPositions = useMemo(() => {
    return (positions || [])
      .map((p) => ({
        symbol: String(p.symbol || "").toUpperCase().trim(),
        quantity: Number(p.quantity) || 0,
        average_price: Number(p.average_price) || 0,
      }))
      .filter((p) => p.symbol && p.quantity > 0);
  }, [positions]);

  useEffect(() => {
    if (!validPositions.length) {
      setData(null);
      setError("");
      return;
    }

    const fetchOverview = async () => {
      try {
        setLoading(true);
        setError("");

        const payload = {
          positions: validPositions.map((p) => ({
            symbol: p.symbol,

            // new names
            quantity: p.quantity,
            average_price: p.average_price,

            // compatibility names
            shares: p.quantity,
            avg_buy_price: p.average_price,
          })),
        };

        const response = await axios.post(
          `${API_BASE_URL}/api/portfolio/overview`,
          payload
        );

        setData(response.data);
      } catch (err) {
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
  }, [validPositions]);

  return { data, loading, error };
}

export default usePortfolioOverview;