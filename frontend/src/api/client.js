const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("token");
  const isDemoSession =
    localStorage.getItem("finpulse_demo_session") === "true";
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    console.log("API REQUEST URL:", url);

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...options,
    });

    const data = await response.json().catch(() => null);

    console.log("API RESPONSE STATUS:", response.status, endpoint);
    console.log("API RESPONSE DATA:", endpoint, data);

    if (response.status === 401) {
      if (isDemoSession) {
        console.warn("401 ignored in demo mode:", endpoint);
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
    console.error("API ERROR:", endpoint, error);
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