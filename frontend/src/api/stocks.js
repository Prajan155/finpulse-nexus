import apiRequest from "./client";

function safeCall(fn, label = "Stock API") {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (err) {
      console.error(`${label} failed:`, err);
      throw err;
    }
  };
}

function cleanSymbol(symbol) {
  return String(symbol || "").trim().toUpperCase();
}

export const getQuote = safeCall((symbol) => {
  const clean = cleanSymbol(symbol);
  return apiRequest(`/api/stocks/${encodeURIComponent(clean)}/quote`);
}, "getQuote");

export const getRecommendation = safeCall((symbol) => {
  const clean = cleanSymbol(symbol);
  return apiRequest(`/api/stocks/${encodeURIComponent(clean)}/recommendation`);
}, "getRecommendation");

export const getRatios = safeCall((symbol) => {
  const clean = cleanSymbol(symbol);
  return apiRequest(`/api/stocks/${encodeURIComponent(clean)}/ratios`);
}, "getRatios");

export const searchSymbols = safeCall((query) =>
  apiRequest(`/api/symbols/search?q=${encodeURIComponent(query || "")}`),
  "searchSymbols"
);

export const getHistory = safeCall((symbol, interval = "1d", range = "6mo") => {
  const clean = cleanSymbol(symbol);
  return apiRequest(
    `/api/stocks/${encodeURIComponent(clean)}/history?interval=${encodeURIComponent(
      interval
    )}&range=${encodeURIComponent(range)}`
  );
}, "getHistory");

export const getRevenueExpenses = safeCall(
  (symbol, frequency = "quarterly") => {
    const clean = cleanSymbol(symbol);
    return apiRequest(
      `/api/stocks/${encodeURIComponent(
        clean
      )}/revenue-expenses?frequency=${encodeURIComponent(frequency)}`
    );
  },
  "getRevenueExpenses"
);

export const getCorrelation = safeCall((tickers, range = "6mo") => {
  const cleaned = (tickers || [])
    .map((t) => cleanSymbol(t))
    .filter(Boolean);

  return apiRequest(
    `/api/correlation?tickers=${encodeURIComponent(
      cleaned.join(",")
    )}&range=${encodeURIComponent(range)}`
  );
}, "getCorrelation");

export const getLongRangeForecast = safeCall((symbol) => {
  const clean = cleanSymbol(symbol);
  return apiRequest(`/api/stocks/${encodeURIComponent(clean)}/forecast/long-range`);
}, "getLongRangeForecast");