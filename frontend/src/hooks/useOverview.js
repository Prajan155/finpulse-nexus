import { useEffect, useState } from "react";
import axios from "axios";

export default function useStockOverview(symbol) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!symbol) return;

    setLoading(true);

    axios
      .get(`/stocks/${symbol}/overview`)
      .then((res) => {
        setData(res.data);
        setError(null);
      })
      .catch(() => {
        setError("Failed to load stock overview");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [symbol]);

  return { data, loading, error };
}