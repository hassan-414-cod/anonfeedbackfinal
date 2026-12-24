function hashString(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** The same two colours every time for a handle or id, so avatars and covers feel unique. */
export function colorsFor(seed: string) {
  const h = hashString(seed || "anon");
  const a = h % 360;
  const b = (a + 60 + (h % 80)) % 360;
  return [`hsl(${a} 85% 60%)`, `hsl(${b} 85% 55%)`] as const;
}

const TONES: Record<string, string> = {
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

export const categoryTone = (category?: string | null) =>
  TONES[category || ""] || "text-zinc-300 border-zinc-400/30 bg-zinc-400/10";
