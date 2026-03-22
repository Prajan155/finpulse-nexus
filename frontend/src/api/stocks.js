import apiRequest from "./client";

function safeCall(fn) {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (err) {
      console.error("Stock API failed:", err);
      return null; // prevents UI crash
    }
  };
}

export const getQuote = safeCall((symbol) =>
  apiRequest(`/api/stocks/${encodeURIComponent(symbol)}/quote`)
);

export const getRecommendation = safeCall((symbol) =>
  apiRequest(`/api/stocks/${encodeURIComponent(symbol)}/recommendation`)
);

export const getRatios = safeCall((symbol) =>
  apiRequest(`/api/stocks/${encodeURIComponent(symbol)}/ratios`)
);

export const searchSymbols = safeCall((query) =>
  apiRequest(`/api/symbols/search?q=${encodeURIComponent(query)}`)
);

export const getHistory = safeCall((symbol, interval = "1d", range = "6mo") =>
  apiRequest(
    `/api/stocks/${encodeURIComponent(symbol)}/history?interval=${interval}&range=${range}`
  )
);

export const getRevenueExpenses = safeCall(
  (symbol, frequency = "quarterly") =>
    apiRequest(
      `/api/stocks/${encodeURIComponent(symbol)}/revenue-expenses?frequency=${frequency}`
    )
);

export const getCorrelation = safeCall((tickers, range = "6mo") =>
  apiRequest(
    `/api/correlation?tickers=${tickers.join(",")}&range=${range}`
  )
);

export const getLongRangeForecast = safeCall((symbol) =>
  apiRequest(`/api/stocks/${encodeURIComponent(symbol)}/forecast/long-range`)
);