"use client";

import { useState } from "react";
import { Flag, Star } from "lucide-react";
import PersonLink from "@/components/person/PersonLink";
import { HelpfulBadge, VoteBadge } from "@/components/project/VoteBadge";
import { Button } from "@/components/ui/Button";
import { errorMessage, timeAgo } from "@/lib/format";
import { useToast } from "@/lib/toast-context";
import { cn } from "@/lib/utils";
import { markHelpful } from "@/services/projects";
import type { Feedback } from "@/types";

const ANSWERS = [
  { key: "whats_good", label: "Good", tone: "bg-acid/15 text-acid" },
  { key: "whats_improvable", label: "Needs fix", tone: "bg-alert/15 text-alert" },
  { key: "suggested_next_step", label: "Next step", tone: "bg-ghost/20 text-violet-300" },
] as const;

export default function FeedbackList({
  feedback,
  isOwner,
  onHelpful,
  onReport,
}: {
  feedback: Feedback[];
  isOwner: boolean;
  onHelpful: (id: string) => void;
  onReport: (id: string) => void;
}) {
  return (
    <ul className="space-y-4">
      {feedback.map((f) => (
        <li key={f.id} className="card p-5 sm:p-6 flex flex-col md:flex-row gap-5 relative group">
          {!f.is_mine && (
            <button
              type="button"
              onClick={() => onReport(f.id)}
              aria-label="Report this comment"
              title="Report"
              className="absolute top-3 right-3 p-2 text-fog hover:text-alert md:opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
            >
              <Flag className="w-4 h-4" />
            </button>
          )}
          <div className="flex md:flex-col items-center md:items-start gap-3 md:w-44 shrink-0 md:border-r border-dashed border-line md:pr-4 pr-8">
            <VoteBadge vote={f.vote} />
            <div className="min-w-0 max-w-full">
              <PersonLink person={f.reviewer || { anonymous_handle: f.reviewer_handle }} size={24} showRole={false} />
              <div className="mono text-[10px] text-fog mt-1">{f.is_mine ? "you · " : ""}{timeAgo(f.created_at)}</div>
            </div>
          </div>

          <div className="flex-grow space-y-4 md:pr-8 min-w-0">
            {f.has_text ? (
              ANSWERS.map(({ key, label, tone }) =>
                f[key] ? (
                  <div key={key}>
                    <span className={cn("mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded", tone)}>{label}</span>
                    <p className="text-sm mt-2 whitespace-pre-wrap break-words">{f[key]}</p>
                  </div>
                ) : null,
              )
            ) : (
              <p className="mono text-xs text-fog py-2">voted without a comment</p>
            )}
            {f.marked_helpful ? <HelpfulBadge /> : isOwner && f.has_text && <HelpfulButton id={f.id} onDone={() => onHelpful(f.id)} />}
          </div>
        </li>
      ))}
    </ul>
  );
}

function HelpfulButton({ id, onDone }: { id: string; onDone: () => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const mark = async () => {
    setBusy(true);
    try {
      await markHelpful(id);
      onDone();
      toast("Marked as helpful. The reviewer earned rep.", "success");
    } catch (e) {
      toast(errorMessage(e, "Couldn't mark as helpful."), "error");
      setBusy(false);
    }
  };
  return (
    <Button variant="ghost" size="sm" loading={busy} onClick={mark}>
      {!busy && <Star className="w-3.5 h-3.5" />} Mark as helpful
    </Button>
  );
}
