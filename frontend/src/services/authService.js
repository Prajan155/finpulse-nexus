const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://finpulse-backend-8b9k.onrender.com";

function buildUrl(path) {
  return `${API_BASE_URL}${path}`;
}

async function parseResponse(response, fallbackMessage) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || fallbackMessage);
    }

    return data;
  }

  const text = await response.text();

  if (!response.ok) {
    throw new Error(text || fallbackMessage);
  }

  throw new Error("Server returned a non-JSON response");
}

export async function signupUser(payload) {
  const response = await fetch(buildUrl("/api/auth/signup"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseResponse(response, "Signup failed");
}

export async function loginUser(payload) {
  const response = await fetch(buildUrl("/api/auth/login"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseResponse(response, "Login failed");
}

export async function getCurrentUser() {
  const token = localStorage.getItem("token");

  const response = await fetch(buildUrl("/api/auth/me"), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return parseResponse(response, "Unauthorized");
}