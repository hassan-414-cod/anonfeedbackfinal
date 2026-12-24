import { ArrowBigDown, ArrowBigUp, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Vote } from "@/types";

/** The up or down arrow of a review. */
export function VoteBadge({ vote, className }: { vote: Vote; className?: string }) {
  const Icon = vote === "up" ? ArrowBigUp : ArrowBigDown;
  return (
    <span
      role="img"
      aria-label={vote === "up" ? "Good" : "Needs work"}
      className={cn("w-9 h-9 shrink-0 rounded-lg flex items-center justify-center", vote === "up" ? "bg-acid/15 text-acid" : "bg-alert/15 text-alert", className)}
    >
      <Icon className="w-6 h-6" aria-hidden />
    </span>
  );
}

export const HelpfulBadge = () => (
  <span className="mono text-[10px] uppercase tracking-widest bg-acid text-on-acid px-2.5 py-1.5 rounded-md inline-flex items-center gap-1.5 font-bold">
    <Star className="w-3 h-3" aria-hidden /> Marked helpful
  </span>
);
