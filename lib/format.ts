import { formatDistanceToNow } from "date-fns";

type Time = string | number | Date | null | undefined;

export function toMillis(t: Time): number {
  if (!t) return 0;
  const ms = new Date(t).getTime();
  return Number.isNaN(ms) ? 0 : ms;
}

export function timeAgo(t: Time) {
  const ms = toMillis(t);
  return ms ? `${formatDistanceToNow(new Date(ms))} ago` : "just now";
}

export const clockTime = (t: Time) =>
  new Date(toMillis(t)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function formatPrice(price?: number | null, currency = "USD") {
  if (price == null || Number.isNaN(Number(price))) return "Price on request";
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(price));
  } catch {
    return `${currency} ${price}`;
  }
}

export function formatBytes(bytes = 0) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** "example.com" from a full address, or "" when it isn't one. */
export function hostOf(url?: string) {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, "") : "";
  } catch {
    return "";
  }
}

/** The message to show for something that was thrown. */
export const errorMessage = (e: unknown, fallback = "Something went wrong. Try again.") =>
  (e instanceof Error && e.message) || fallback;
