import { useEffect, useState } from "react";
import { getRecommendation } from "../api/stocks";

function useRecommendation(symbol) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadRecommendation() {
      try {
        setLoading(true);
        setError("");
        const result = await getRecommendation(symbol);
        if (!ignore) {
          setData(result);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load recommendation");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    if (symbol) {
      loadRecommendation();
    }

    return () => {
      ignore = true;
    };
  }, [symbol]);

  return { data, loading, error };
}

export default useRecommendation;