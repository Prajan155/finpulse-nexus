import { useEffect, useMemo, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
const COMPARE_REFRESH_MS = 30 * 1000;

function normalizeSymbols(symbols = []) {
  return [
    ...new Set(
      symbols
        .map((s) => String(s || "").trim().toUpperCase())
        .filter(Boolean)
    ),
  ].slice(0, 4);
}

function normalizeRange(range = "3mo") {
  const map = {
    "1M": "1mo",
    "3M": "3mo",
    "6M": "6mo",
    "1Y": "1y",
    "2Y": "2y",
    "5Y": "5y",
    "1mo": "1mo",
    "3mo": "3mo",
    "6mo": "6mo",
    "1y": "1y",
    "2y": "2y",
    "5y": "5y",
  };

  return map[String(range || "").trim()] || "3mo";
}

function getCompareCacheKey(symbols = [], range = "3mo") {
  return `finpulse_compare_${symbols.join(",")}_${range}`;
}

function getEmptyCompareData() {
  return {
    symbols: [],
    companies: [],
    history: [],
    metric_winners: {},
    correlation: {
      symbols: [],
      matrix: [],
      window_days: 0,
    },
  };
}

async function fetchJson(url) {
  const response = await fetch(url, {
    cache: "no-store",
    headers: {
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.detail || data?.message || `Request failed: ${response.status}`
    );
  }

  return data;
}

function normalizeCompany(company = {}) {
  return {
    ...company,

    symbol:
      company?.symbol ??
      company?.ticker ??
      company?.stock_symbol ??
      "",

    company_name:
      company?.company_name ??
      company?.companyName ??
      company?.name ??
      "",

    sector:
      company?.sector ??
      company?.industry ??
      null,

    current_price:
      company?.current_price ??
      company?.currentPrice ??
      company?.price ??
      null,

    change:
      company?.change ??
      company?.price_change ??
      null,

    change_percent:
      company?.change_percent ??
      company?.changePercent ??
      company?.price_change_percent ??
      null,

    pe_ratio:
      company?.pe_ratio ??
      company?.pe ??
      company?.trailingPE ??
      company?.trailing_pe ??
      null,

    pb_ratio:
      company?.pb_ratio ??
      company?.pb ??
      company?.priceToBook ??
      company?.price_to_book ??
      null,

    dividend_yield:
      company?.dividend_yield ??
      company?.dividendYield ??
      null,

    roe:
      company?.roe ??
      company?.returnOnEquity ??
      company?.return_on_equity ??
      null,

    debt_to_equity:
      company?.debt_to_equity ??
      company?.debtToEquity ??
      company?.de_ratio ??
      null,

    profit_margin:
      company?.profit_margin ??
      company?.profitMargin ??
      company?.net_margin ??
      null,

    market_cap:
      company?.market_cap ??
      company?.marketCap ??
      company?.marketcap ??
      null,

    recommendation: {
      label:
        company?.recommendation?.label ??
        company?.recommendation_label ??
        company?.recommendation ??
        "N/A",
      score:
        company?.recommendation?.score ??
        company?.recommendation_score ??
        company?.score ??
        null,
    },
  };
}

function useCompareStocks(symbols = [], range = "3mo") {
  const normalizedSymbols = useMemo(() => normalizeSymbols(symbols), [symbols]);
  const normalizedRange = useMemo(() => normalizeRange(range), [range]);

  const cacheKey = useMemo(
    () => getCompareCacheKey(normalizedSymbols, normalizedRange),
    [normalizedSymbols, normalizedRange]
  );

  const [data, setData] = useState(getEmptyCompareData());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!normalizedSymbols.length) {
      setData(getEmptyCompareData());
      setLoading(false);
      setError("");
      return;
    }

    try {
      const cached = localStorage.getItem(cacheKey);
      if (!cached) return;

      const parsed = JSON.parse(cached);
      if (parsed) {
        setData(parsed);
        setError("");
      }
    } catch {
      // ignore broken cache
    }
  }, [cacheKey, normalizedSymbols]);

  useEffect(() => {
    if (!normalizedSymbols.length) {
      setData(getEmptyCompareData());
      setLoading(false);
      setError("");
      return;
    }

    let ignore = false;

    async function loadCompare() {
      setLoading(true);
      setError("");

      try {
        const compareQuery = new URLSearchParams({
          symbols: normalizedSymbols.join(","),
          range: normalizedRange,
        });

        const correlationQuery = new URLSearchParams({
          tickers: normalizedSymbols.join(","),
          range: normalizedRange,
        });

        const compareUrl = `${API_BASE_URL}/api/stocks/compare?${compareQuery.toString()}`;
        const correlationUrl = `${API_BASE_URL}/api/correlation?${correlationQuery.toString()}`;

        const compareResult = await fetchJson(compareUrl);

        let correlationResult = {
          symbols: normalizedSymbols,
          matrix: [],
          window_days: 0,
        };

        try {
          correlationResult = await fetchJson(correlationUrl);
        } catch (correlationError) {
          console.warn("Correlation fetch failed:", correlationError);
        }

        const normalizedCompanies = Array.isArray(compareResult?.companies)
          ? compareResult.companies.map(normalizeCompany)
          : [];

        console.log("RAW COMPARE COMPANIES:", compareResult?.companies);
        console.log("NORMALIZED COMPARE COMPANIES:", normalizedCompanies);

        const nextData = {
          symbols: compareResult?.symbols || normalizedSymbols,
          companies: normalizedCompanies,
          history: compareResult?.history || [],
          metric_winners: compareResult?.metric_winners || {},
          correlation: {
            symbols: correlationResult?.symbols || normalizedSymbols,
            matrix: correlationResult?.matrix || [],
            window_days: correlationResult?.window_days || 0,
          },
        };

        try {
          localStorage.setItem(cacheKey, JSON.stringify(nextData));
        } catch {
          // ignore storage failures
        }

        if (!ignore) {
          setData(nextData);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err?.message || "Something went wrong while loading compare data"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadCompare();

    const interval = window.setInterval(() => {
      loadCompare();
    }, COMPARE_REFRESH_MS);

    return () => {
      ignore = true;
      window.clearInterval(interval);
    };
  }, [API_BASE_URL, cacheKey, normalizedRange, normalizedSymbols]);

  return { data, loading, error };
}

export default useCompareStocks;