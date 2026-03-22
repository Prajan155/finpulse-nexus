import { useEffect, useState } from "react";
import { getRevenueExpenses } from "../api/stocks";

function useRevenueExpenses(symbol, frequency = "quarterly") {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadRevenueExpenses() {
      try {
        setLoading(true);
        setError("");
        const result = await getRevenueExpenses(symbol, frequency);
        if (!ignore) {
          setData(result);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load revenue and expenses");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    if (symbol) {
      loadRevenueExpenses();
    }

    return () => {
      ignore = true;
    };
  }, [symbol, frequency]);

  return { data, loading, error };
}

export default useRevenueExpenses;