export function formatPrice(value) {
  if (value === null || value === undefined || value === "N/A") return "N/A";

  const num = Number(value);
  if (Number.isNaN(num)) return value;

  return num.toFixed(2);
}

export function formatPercent(value) {
  if (value === null || value === undefined || value === "N/A") return "N/A";

  const num = Number(value);
  if (Number.isNaN(num)) return value;

  return `${num.toFixed(2)}%`;
}

export function formatLargeNumber(value) {
  if (value === null || value === undefined || value === "N/A") return "N/A";

  const num = Number(value);
  if (Number.isNaN(num)) return value;

  const abs = Math.abs(num);

  if (abs >= 1_000_000_000_000) return `${(num / 1_000_000_000_000).toFixed(2)}T`;
  if (abs >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${(num / 1_000).toFixed(2)}K`;

  return num.toFixed(2);
}