import apiRequest from "../api/client";

export async function getWatchlist() {
  return apiRequest("/api/watchlist/");
}

export async function addToWatchlist(symbol) {
  const cleaned = symbol?.trim().toUpperCase();

  if (!cleaned) {
    throw new Error("Symbol is required");
  }

  return apiRequest(`/api/watchlist/?symbol=${encodeURIComponent(cleaned)}`, {
    method: "POST",
  });
}

export async function removeFromWatchlist(symbol) {
  const cleaned = symbol?.trim().toUpperCase();

  if (!cleaned) {
    throw new Error("Symbol is required");
  }

  return apiRequest(`/api/watchlist/${encodeURIComponent(cleaned)}`, {
    method: "DELETE",
  });
}