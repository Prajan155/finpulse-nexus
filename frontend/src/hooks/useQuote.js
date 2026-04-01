import { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

function useQuote(symbol) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!symbol) return;

    const fetchQuote = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(
          `${API_BASE_URL}/api/stocks/${symbol}/quote`
        );

        if (!res.ok) {
          throw new Error("Failed to fetch quote");
        }

        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err.message || "Error fetching quote");
      } finally {
        setLoading(false);
      }
    };

    fetchQuote();
  }, [symbol]);

  return { data, loading, error };
}

export default useQuote;