import type { Person } from "@/types";

export const handleOf = (p?: Person | null) => p?.anonymous_handle || p?.handle || "";

/** Real name when the person chose to show it, otherwise their random handle. */
export function displayName(p?: Person | null) {
  if (!p) return "";
  if (p.identity_mode === "named" && p.display_name?.trim()) return p.display_name.trim();
  return handleOf(p);
}

export const isAnonymous = (p?: Person | null) => !p || p.identity_mode !== "named";

/**
 * Posted from an anonymous login: the server only says "Anonymous#1234". There is no profile
 * behind it, so it can't be opened, connected with or messaged.
 */
export const isMasked = (p?: Person | null) => /^Anonymous#\d+$/.test(handleOf(p));

/** "Senior Analyst at Acme" / "Senior Analyst" / "Acme". */
export function roleLine(p?: Person | null) {
  const h = p?.headline?.trim();
  const c = p?.company?.trim();
  if (h && c) return `${h} at ${c}`;
  return h || c || "";
}

/** URL-safe links; handles contain "#". */
export const profileHref = (handle: string) => `/u/${encodeURIComponent(handle)}`;
export const messageHref = (handle: string, projectId?: string) => {
  const qs = new URLSearchParams({ to: handle });
  if (projectId) qs.set("project", projectId);
  return `/messages?${qs}`;
};

const ADJECTIVES = [
  "Neon", "Retro", "Lunar", "Cyber", "Cosmic", "Pixel", "Quantum", "Crypto",
  "Holo", "Astro", "Silent", "Shadow", "Hollow", "Static", "Velvet", "Rogue",
];
const NOUNS = [
  "Builder", "Crafter", "Hacker", "Coder", "Designer", "Maker", "Creator",
  "Smith", "Ninja", "Wizard", "Ghost", "Phantom", "Critic", "Fox", "Owl",
];

export function generateHandle() {
  const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];
  return `${pick(ADJECTIVES)}${pick(NOUNS)}#${Math.floor(Math.random() * 9000) + 1000}`;
}
