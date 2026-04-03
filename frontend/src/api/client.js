const RAW_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
const API_BASE_URL = RAW_API_BASE_URL.replace(/\/+$/, "");

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("token");
  const isDemoSession =
    localStorage.getItem("finpulse_demo_session") === "true";

  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${normalizedEndpoint}`;

  try {
    console.log("API BASE URL:", API_BASE_URL);
    console.log("API REQUEST URL:", url);

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
      ...options,
    });

    const data = await response.json().catch(() => null);

    console.log("API RESPONSE STATUS:", response.status, normalizedEndpoint);
    console.log("API RESPONSE DATA:", normalizedEndpoint, data);

    if (response.status === 401) {
      if (isDemoSession) {
        console.warn("401 ignored in demo mode:", normalizedEndpoint);
        return null;
      }

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.dispatchEvent(new CustomEvent("finpulse:logout"));

      throw new Error("Session expired. Please login again.");
    }

    if (!response.ok) {
      throw new Error(
        data?.detail ||
          data?.message ||
          `API Error: ${response.status}`
      );
    }

    return data;
  } catch (error) {
    console.error("API ERROR:", normalizedEndpoint, error);
    throw error;
  }
}

export async function askFirePulse(
  question,
  symbol = null,
  compareSymbols = null,
  portfolio = null,
  watchlist = null
) {
  return apiRequest("/api/firepulse/chat", {
    method: "POST",
    body: JSON.stringify({
      question,
      symbol,
      compare_symbols: compareSymbols,
      portfolio,
      watchlist,
    }),
  });
}

export default apiRequest;