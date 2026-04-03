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

function buildSymbolPath(symbol, suffix) {
  const clean = cleanSymbol(symbol);
  if (!clean) {
    throw new Error("Stock symbol is required");
  }
  return `/api/stocks/${encodeURIComponent(clean)}${suffix}`;
}

export const getQuote = safeCall((symbol) => {
  return apiRequest(buildSymbolPath(symbol, "/quote"));
}, "getQuote");

export const getRecommendation = safeCall((symbol) => {
  return apiRequest(buildSymbolPath(symbol, "/recommendation"));
}, "getRecommendation");

export const getRatios = safeCall((symbol) => {
  return apiRequest(buildSymbolPath(symbol, "/ratios"));
}, "getRatios");

export const searchSymbols = safeCall((query) => {
  return apiRequest(`/api/symbols/search?q=${encodeURIComponent(query || "")}`);
}, "searchSymbols");

export const getHistory = safeCall((symbol, interval = "1d", range = "6mo") => {
  return apiRequest(
    `${buildSymbolPath(symbol, "/history")}?interval=${encodeURIComponent(
      interval
    )}&range=${encodeURIComponent(range)}`
  );
}, "getHistory");

export const getRevenueExpenses = safeCall((symbol, frequency = "quarterly") => {
  return apiRequest(
    `${buildSymbolPath(
      symbol,
      "/revenue-expenses"
    )}?frequency=${encodeURIComponent(frequency)}`
  );
}, "getRevenueExpenses");

export const getCorrelation = safeCall((tickers, range = "6mo") => {
  const cleaned = (tickers || [])
    .map((t) => cleanSymbol(t))
    .filter(Boolean);

  if (cleaned.length < 2) {
    throw new Error("At least 2 tickers are required");
  }

  return apiRequest(
    `/api/correlation?tickers=${encodeURIComponent(
      cleaned.join(",")
    )}&range=${encodeURIComponent(range)}`
  );
}, "getCorrelation");

export const getLongRangeForecast = safeCall((symbol) => {
  return apiRequest(buildSymbolPath(symbol, "/forecast/long-range"));
}, "getLongRangeForecast");