"use client";

import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { HelpfulBadge, VoteBadge } from "@/components/project/VoteBadge";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui/Feedback";
import { timeAgo } from "@/lib/format";
import type { Feedback } from "@/types";

/** Feedback I gave to other people's projects. */
export default function ReviewList({ reviews, loading, onRetry }: { reviews?: Feedback[]; loading: boolean; onRetry: () => void }) {
  if (loading) return <ListSkeleton />;
  if (!reviews) return <ErrorState title="Couldn't load your feedback." onRetry={onRetry} />;
  if (reviews.length === 0) {
    return (
      <EmptyState icon={MessageSquare} title="No feedback given yet" action={<ButtonLink href="/feed">Explore projects</ButtonLink>}>
        Help someone out: honest feedback that gets marked helpful earns you rep.
      </EmptyState>
    );
  }
  return (
    <ul className="grid lg:grid-cols-2 gap-4">
      {reviews.map((f) => (
        <li key={f.id} className="card p-5 min-w-0">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3 min-w-0">
              <VoteBadge vote={f.vote} />
              <Link href={`/project/${f.project_id}`} className="font-bold truncate hover:text-acid">{f.project_title || "Project"}</Link>
            </div>
            <span className="mono text-[11px] text-fog shrink-0">{timeAgo(f.created_at)}</span>
          </div>
          {f.has_text ? (
            <p className="text-sm text-paper/90 line-clamp-3">&quot;{f.whats_good || f.whats_improvable || f.suggested_next_step}&quot;</p>
          ) : (
            <p className="mono text-xs text-fog">voted without a comment</p>
          )}
          {f.marked_helpful && <div className="mt-3"><HelpfulBadge /></div>}
        </li>
      ))}
    </ul>
  );
}
