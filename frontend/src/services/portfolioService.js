function getAuthHeaders() {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function getPortfolioHoldings() {
  const response = await fetch("/api/portfolio/holdings", {
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to fetch holdings");
  }

  return data;
}

export async function addPortfolioHolding(payload) {
  const response = await fetch("/api/portfolio/holdings", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to add holding");
  }

  return data;
}

export async function updatePortfolioHolding(id, payload) {
  const response = await fetch(`/api/portfolio/holdings/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update holding");
  }

  return data;
}

export async function deletePortfolioHolding(id) {
  const response = await fetch(`/api/portfolio/holdings/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to delete holding");
  }

  return data;
}