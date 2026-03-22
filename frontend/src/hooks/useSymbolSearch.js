import { useEffect, useState } from "react";
import { searchSymbols } from "../api/stocks";

function useSymbolSearch(query) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function runSearch() {
      if (!query.trim()) {
        setResults([]);
        setError("");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await searchSymbols(query);

        if (!ignore) {
          if (Array.isArray(data)) {
            setResults(data);
          } else if (Array.isArray(data.results)) {
            setResults(data.results);
          } else if (Array.isArray(data.symbols)) {
            setResults(data.symbols);
          } else {
            setResults([]);
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to search symbols");
          setResults([]);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    const timeoutId = setTimeout(runSearch, 300);

    return () => {
      ignore = true;
      clearTimeout(timeoutId);
    };
  }, [query]);

  return { results, loading, error };
}

export default useSymbolSearch;