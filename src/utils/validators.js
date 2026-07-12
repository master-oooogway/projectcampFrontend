export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || "");
}

export function isNonEmpty(value) {
  return Boolean(value && value.trim().length > 0);
}

export function minLength(value, length) {
  return Boolean(value && value.length >= length);
}
