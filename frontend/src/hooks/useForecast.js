import { useEffect, useState } from "react";
import { getLongRangeForecast } from "../api/stocks";

function useForecast(symbol) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadForecast() {
      try {
        setLoading(true);
        setError("");
        const result = await getLongRangeForecast(symbol);
        if (!ignore) {
          setData(result);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load forecast");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    if (symbol) {
      loadForecast();
    } else {
      setData(null);
      setLoading(false);
    }

    return () => {
      ignore = true;
    };
  }, [symbol]);

  return { data, loading, error };
}

export default useForecast;