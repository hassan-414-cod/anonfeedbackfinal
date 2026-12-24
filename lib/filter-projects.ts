import { toMillis } from "@/lib/format";
import type { Project } from "@/types";

export type Sort = "newest" | "popular" | "discussed";

export const SORTS: { id: Sort; label: string }[] = [
  { id: "newest", label: "Newest" },
  { id: "popular", label: "Popular" },
  { id: "discussed", label: "Most discussed" },
];

export interface Filters {
  q: string;
  field: string;
  saleOnly: boolean;
  sort: Sort;
}

const SCORE: Record<Sort, (p: Project) => number> = {
  newest: () => 0,
  popular: (p) => p.upvotes || 0,
  discussed: (p) => p.feedback_count || 0,
};

const matches = (texts: (string | null | undefined)[], term: string) =>
  !term || texts.some((t) => t?.toLowerCase().includes(term));

export function filterProjects(projects: Project[], { q, field, saleOnly, sort }: Filters) {
  const term = q.trim().toLowerCase();
  const score = SCORE[sort];
  return projects
    .filter(
      (p) =>
        (!field || p.category === field) &&
        (!saleOnly || p.for_sale) &&
        matches([p.title, p.description, p.category, p.owner_handle, p.owner?.display_name, p.owner?.headline, p.owner?.company], term),
    )
    .sort((a, b) => score(b) - score(a) || toMillis(b.created_at) - toMillis(a.created_at));
}

export type OwnerFilter = "all" | "public" | "private" | "sale";

export const OWNER_FILTERS: { id: OwnerFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "public", label: "Public" },
  { id: "private", label: "Hidden" },
  { id: "sale", label: "For sale" },
];

/** For lists of my own projects (dashboard and profile). */
export function filterOwn(projects: Project[], filter: OwnerFilter, q = "") {
  const term = q.trim().toLowerCase();
  return projects.filter((p) => {
    const kept =
      filter === "all" ||
      (filter === "sale" ? !!p.for_sale : filter === "private" ? p.visibility === "private" : p.visibility !== "private");
    return kept && matches([p.title, p.description, p.category], term);
  });
}
