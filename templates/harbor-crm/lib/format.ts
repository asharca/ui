const currencyCompact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

const currencyFull = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 0,
});

/** `$48.5K` — dense surfaces such as cards, chart labels and table cells. */
export function formatMoney(value: number) {
  return currencyCompact.format(value);
}

/** `$48,500` — detail views where the exact figure matters. */
export function formatMoneyFull(value: number) {
  return currencyFull.format(value);
}

export function formatPercent(ratio: number) {
  return percent.format(ratio);
}

/** Relative age of a touchpoint expressed in whole days. */
export function formatDaysAgo(days: number) {
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  return weeks === 1 ? "1w ago" : `${weeks}w ago`;
}

/** Distance to a close date expressed in whole days; negative is overdue. */
export function formatCloseIn(days: number) {
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return "Closes today";
  if (days === 1) return "Closes tomorrow";
  if (days < 14) return `Closes in ${days}d`;
  return `Closes in ${Math.round(days / 7)}w`;
}

export function formatMinutesAgo(minutes: number) {
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return formatDaysAgo(Math.floor(hours / 24));
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
