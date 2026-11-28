import { formatDistanceToNow } from "date-fns";

/**
 * Fields a person works in, and the field a project belongs to. One list for both, so
 * "people in Finance" and "Finance projects" always line up.
 * NOTE: the backend's CATEGORIES enum (backend/src/constants.js) must match this list.
 */
export const FIELDS = [
  "Technology & IT",
  "Software Development",
  "Data & AI",
  "Design & Creative",
  "Marketing & Sales",
  "Finance & Accounting",
  "Business & Startups",
  "Logistics & Supply Chain",
  "Engineering",
  "Healthcare",
  "Education",
  "Real Estate",
  "Legal",
  "Media & Content",
  "Research & Science",
  "Other",
];

/** Project categories are the same as fields. */
export const CATEGORIES = FIELDS;

/** Who can download a project's file. `on_request` = people ask, the owner approves each one. */
export const DOWNLOAD_OPTIONS = [
  { value: "download_allowed", label: "Download allowed", short: "Can download", help: "Anyone can download the file." },
  { value: "on_request", label: "Download on request", short: "On request", help: "People ask first; you approve each request in your dashboard." },
  { value: "view_only", label: "No download (view only)", short: "No download", help: "People can view it on the page but can't download it." },
  { value: "off", label: "Hide the file", short: "File hidden", help: "Only the description is shown." },
] as const;

export const downloadLabel = (v?: string) =>
  DOWNLOAD_OPTIONS.find((o) => o.value === v)?.label || "No download (view only)";

export const CURRENCIES =["USD", "EUR", "GBP", "PKR", "INR", "AED"];

/** Shape of a person as the UI shows them. Every field is optional because older API
 * responses only carry the anonymous handle. */
export interface PersonLike {
  anonymous_handle?: string;
  handle?: string;
  identity_mode?: "anonymous" | "named";
  display_name?: string | null;
  field?: string | null;
  headline?: string | null;
  company?: string | null;
}

export const handleOf = (p?: PersonLike | null) => p?.anonymous_handle || p?.handle || "";

/** Real name when the person chose to show it, otherwise their random handle. */
export function displayName(p?: PersonLike | null) {
  if (!p) return "";
  if (p.identity_mode === "named" && p.display_name?.trim()) return p.display_name.trim();
  return handleOf(p);
}

export const isAnonymous = (p?: PersonLike | null) => !p || p.identity_mode !== "named";

/** "Senior Analyst at Acme" / "Senior Analyst" / "Acme". */
export function roleLine(p?: PersonLike | null) {
  const h = p?.headline?.trim();
  const c = p?.company?.trim();
  if (h && c) return `${h} at ${c}`;
  return h || c || "";
}

/** URL-safe profile link; handles contain "#". */
export const profileHref = (handle: string) => `/u/${encodeURIComponent(handle)}`;

export function formatPrice(price?: number | null, currency = "USD") {
  if (price == null || Number.isNaN(Number(price))) return "Price on request";
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(price));
  } catch {
    return `${currency} ${price}`;
  }
}

export const PROJECT_TYPES = [
  { id: "link", label: "Website Link" },
  { id: "doc", label: "Document" },
  { id: "code", label: "Code Snippet" },
  { id: "image", label: "Image / Design" },
  { id: "video", label: "Video Demo" },
] as const;

export const FREE_MAX_UPLOADS = 5;
export const FREE_MAX_MB = 50;
export const PRO_MAX_MB = 500;
export const FREE_REVIEWS_PER_DAY = 15;

const ADJECTIVES = [
  "Neon", "Retro", "Lunar", "Cyber", "Cosmic", "Pixel", "Quantum", "Crypto",
  "Holo", "Astro", "Silent", "Shadow", "Hollow", "Static", "Velvet", "Rogue",
];
const NOUNS = [
  "Builder", "Crafter", "Hacker", "Coder", "Designer", "Maker", "Creator",
  "Smith", "Ninja", "Wizard", "Ghost", "Phantom", "Critic", "Fox", "Owl",
];

export function generateHandle() {
  const num = Math.floor(Math.random() * 9000) + 1000;
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return `${adj}${noun}#${num}`;
}

export function hashString(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Deterministic colour pair for a handle / id so anonymous avatars feel unique. */
export function colorsFor(seed: string) {
  const h = hashString(seed || "anon");
  const a = h % 360;
  const b = (a + 60 + (h % 80)) % 360;
  return [`hsl(${a} 85% 60%)`, `hsl(${b} 85% 55%)`] as const;
}

export function toMillis(t: any): number {
  if (!t) return 0;
  if (typeof t.toMillis === "function") return t.toMillis();
  if (typeof t.seconds === "number") return t.seconds * 1000;
  const d = new Date(t).getTime();
  return Number.isNaN(d) ? 0 : d;
}

export function timeAgo(t: any) {
  const ms = toMillis(t);
  if (!ms) return "just now";
  return `${formatDistanceToNow(new Date(ms))} ago`;
}

export function authMessage(err: any): string {
  const code: string = err?.code || "";
  const map: Record<string, string> = {
    "auth/invalid-credential": "Wrong email or password.",
    "auth/wrong-password": "Wrong email or password.",
    "auth/user-not-found": "No account found with that email.",
    "auth/email-already-in-use": "That email already has an account. Try logging in.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/invalid-email": "That email address doesn't look right.",
    "auth/too-many-requests": "Too many attempts. Wait a moment and try again.",
    "auth/network-request-failed": "Network error. Check your connection.",
  };
  return map[code] || err?.message || "Something went wrong. Try again.";
}

export function categoryTone(category: string) {
  const tones: Record<string, string> = {
    "Technology & IT": "text-sky-300 border-sky-400/30 bg-sky-400/10",
    "Software Development": "text-orange-300 border-orange-400/30 bg-orange-400/10",
    "Data & AI": "text-emerald-300 border-emerald-400/30 bg-emerald-400/10",
    "Design & Creative": "text-amber-300 border-amber-400/30 bg-amber-400/10",
    "Marketing & Sales": "text-pink-300 border-pink-400/30 bg-pink-400/10",
    "Finance & Accounting": "text-teal-300 border-teal-400/30 bg-teal-400/10",
    "Business & Startups": "text-lime-300 border-lime-400/30 bg-lime-400/10",
    "Logistics & Supply Chain": "text-cyan-300 border-cyan-400/30 bg-cyan-400/10",
    Engineering: "text-slate-300 border-slate-400/30 bg-slate-400/10",
    Healthcare: "text-rose-300 border-rose-400/30 bg-rose-400/10",
    Education: "text-indigo-300 border-indigo-400/30 bg-indigo-400/10",
    "Real Estate": "text-yellow-300 border-yellow-400/30 bg-yellow-400/10",
    Legal: "text-stone-300 border-stone-400/30 bg-stone-400/10",
    "Media & Content": "text-fuchsia-300 border-fuchsia-400/30 bg-fuchsia-400/10",
    "Research & Science": "text-violet-300 border-violet-400/30 bg-violet-400/10",
    // older categories still on existing projects
    "Web App": "text-sky-300 border-sky-400/30 bg-sky-400/10",
    "Mobile App": "text-violet-300 border-violet-400/30 bg-violet-400/10",
    "AI Agent": "text-emerald-300 border-emerald-400/30 bg-emerald-400/10",
    "Business Idea": "text-lime-300 border-lime-400/30 bg-lime-400/10",
  };
  return tones[category] || "text-zinc-300 border-zinc-400/30 bg-zinc-400/10";
}

export const DEFAULT_ROOMS = [
  { id: "design-roast", name: "Design Roast", topic: "Design Feedback", description: "Brutally honest takes on UI, UX and visuals." },
  { id: "code-review", name: "Code Review & Architecture", topic: "Code Review", description: "Paste a snippet, get it picked apart." },
  { id: "startup-ideas", name: "Startup Ideas Validation", topic: "Startup Ideas", description: "Pitch it. Nobody knows who you are." },
  { id: "general", name: "General Chat", topic: "General Chat", description: "Anything goes. Nothing is traced." },
];

export const ROOM_TOPICS = ["Design Feedback", "Code Review", "Startup Ideas", "General Chat"];
