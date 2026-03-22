import { useEffect, useState } from "react";
import { getCorrelation } from "../api/stocks";

function useCorrelation(tickers, range = "6mo") {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadCorrelation() {
      try {
        setLoading(true);
        setError("");

        const result = await getCorrelation(tickers, range);

        if (!ignore) {
          setData(result);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load correlation");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    if (Array.isArray(tickers) && tickers.length >= 2) {
      loadCorrelation();
    } else {
      setData(null);
      setLoading(false);
      setError("");
    }

    return () => {
      ignore = true;
    };
  }, [JSON.stringify(tickers), range]);

  return { data, loading, error };
}

export default useCorrelation;