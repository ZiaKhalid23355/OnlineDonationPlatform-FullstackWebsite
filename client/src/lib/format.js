const euroWhole = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const euroExact = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
const number = new Intl.NumberFormat("en-IE");

// €25 for whole amounts, €25.50 otherwise
export const euros = (value) => (Number.isInteger(value) ? euroWhole : euroExact).format(value);
export const count = (value) => number.format(value);

export const percent = (raised, goal) => (goal > 0 ? Math.round((raised / goal) * 100) : 0);

export function shortDate(value) {
  return new Date(value).toLocaleDateString("en-IE", { day: "numeric", month: "short", year: "numeric" });
}

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
export function timeAgo(value, now = Date.now()) {
  const seconds = Math.round((new Date(value) - now) / 1000);
  const units = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit);
  }
  return "just now";
}

export function monthLabel(key, style = "short") {
  const [year, month] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-IE", { month: style, timeZone: "UTC" });
}

// Cause images come in two sizes: /media/causes/<slug>-640.webp and -1280.webp
export function imageSet(src) {
  if (!/-1280\.webp$/.test(src)) return { src };
  return { src, srcSet: `${src.replace("-1280.", "-640.")} 640w, ${src} 1280w` };
}
