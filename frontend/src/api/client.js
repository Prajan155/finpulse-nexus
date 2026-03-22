const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...options,
    });

    if (response.status === 401) {
      // logout on invalid token
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.dispatchEvent(new CustomEvent("finpulse:logout"));

      throw new Error("Session expired. Please login again.");
    }

    const data = await response.json().catch(() => null);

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

export default apiRequest;