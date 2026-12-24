import { Lock, Tag } from "lucide-react";
import { categoryTone } from "@/lib/colors";
import { formatPrice } from "@/lib/format";
import type { Project } from "@/types";

export function CategoryBadge({ category }: { category?: string | null }) {
  return (
    <span className={`mono text-[10px] uppercase tracking-wider px-2 py-1 rounded-md border ${categoryTone(category)}`}>
      {category || "Other"}
    </span>
  );
}

/** Price and "only you", drawn over a project's cover. */
export function CoverBadges({ project }: { project: Project }) {
  return (
    <div className="absolute top-3 left-3 flex gap-2 pointer-events-none">
      {project.for_sale && (
        <span className="inline-flex items-center gap-1 rounded-lg bg-acid text-on-acid px-2 py-1 text-xs font-black">
          <Tag className="w-3 h-3" aria-hidden /> {formatPrice(project.price, project.currency)}
        </span>
      )}
      {project.visibility === "private" && (
        <span className="inline-flex items-center gap-1 rounded-lg bg-ink/80 text-amber-300 px-2 py-1 text-xs font-bold">
          <Lock className="w-3 h-3" aria-hidden /> only you
        </span>
      )}
    </div>
  );
}
