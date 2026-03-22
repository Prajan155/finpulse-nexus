export function getCurrencySymbol(currency) {
  const map = {
    USD: "$",
    INR: "₹",
    EUR: "€",
    GBP: "£",
    JPY: "¥",
    CNY: "¥",
    CAD: "C$",
    AUD: "A$",
  };

  return map[currency] || currency || "";
}

export function formatCurrency(value, currency) {
  if (value === null || value === undefined) return "N/A";

  const symbol = getCurrencySymbol(currency);

  const formatted = Number(value).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `${symbol}${formatted}`;
}