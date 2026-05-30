export function formatLabel(value?: string) {
  if (!value) {
    return "Unknown";
  }

  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function formatPrice(value?: number) {
  if (!value) {
    return "Unknown";
  }

  return `$${value}`;
}
