import { useEffect, useState } from "react";
import { getRatios } from "../api/stocks";

function useStockRatios(symbol) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadRatios() {
      try {
        setLoading(true);
        setError("");

        const result = await getRatios(symbol);

        if (!ignore) {
          setData(result);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load ratios");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    if (symbol) {
      loadRatios();
    }

    return () => {
      ignore = true;
    };
  }, [symbol]);

  return { data, loading, error };
}

export default useStockRatios;