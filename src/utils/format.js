export function formatDate(dateStr) {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";
}

export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  const response = error?.response?.data;
  if (response?.message) return response.message;
  if (Array.isArray(response?.errors) && response.errors.length) {
    const first = response.errors[0];
    return first?.msg || first?.message || String(first);
  }
  if (error?.message) return error.message;
  return fallback;
}
