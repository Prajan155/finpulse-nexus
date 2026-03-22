import { useEffect, useState } from "react";
import { getQuote } from "../api/stocks";

function useStockQuote(symbol) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadQuote() {
      try {
        setLoading(true);
        setError("");
        const result = await getQuote(symbol);
        if (!ignore) {
          setData(result);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load quote");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    if (symbol) {
      loadQuote();
    }

    return () => {
      ignore = true;
    };
  }, [symbol]);

  return { data, loading, error };
}

export default useStockQuote;