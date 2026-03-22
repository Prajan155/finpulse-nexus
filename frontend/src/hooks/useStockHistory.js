import { useEffect, useState } from "react";
import { getHistory } from "../api/stocks";

function useStockHistory(symbol, interval = "1d", range = "6mo") {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadHistory() {
      try {
        setLoading(true);
        setError("");
        const result = await getHistory(symbol, interval, range);
        if (!ignore) {
          setData(result);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load history");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    if (symbol) {
      loadHistory();
    }

    return () => {
      ignore = true;
    };
  }, [symbol, interval, range]);

  return { data, loading, error };
}

export default useStockHistory;