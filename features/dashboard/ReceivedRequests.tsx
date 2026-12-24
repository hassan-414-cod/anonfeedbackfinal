"use client";

import { useState } from "react";
import { Check, Inbox, Tag, X, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui/Feedback";
import { FilterChips } from "@/components/ui/Tabs";
import { useActivity } from "@/features/activity/activity-context";
import { useQuery } from "@/hooks/use-query";
import { errorMessage } from "@/lib/format";
import { useToast } from "@/lib/toast-context";
import { answerRequest, listReceived } from "@/services/requests";
import type { ProjectRequest, RequestKind } from "@/types";
import RequestCard, { isWaiting } from "./RequestCard";

const TEXT: Record<RequestKind, { intro: string; waiting: string; empty: string; icon: LucideIcon; yes: "approved" | "accepted"; yesLabel: string; done: string }> = {
  download: {
    intro: "People asking to download files you set to “Download on request”. Approve to let them download.",
    waiting: "Waiting",
    empty: "No download requests yet. Set a project's file to “Download on request” to get them.",
    icon: Inbox,
    yes: "approved",
    yesLabel: "Approve",
    done: "Approved. They can download the file now.",
  },
  buy: {
    intro: "People who want to buy your projects. Accept an offer, then agree payment and hand-over with the buyer.",
    waiting: "New",
    empty: "No buyers yet. Put a project up for sale to get offers.",
    icon: Tag,
    yes: "accepted",
    yesLabel: "Accept",
    done: "Offer accepted. Agree payment and hand-over with the buyer.",
  },
};

/** Download requests or offers on my projects. `onAnswered` updates the counts around it. */
export default function ReceivedRequests({ kind, uid, onAnswered }: { kind: RequestKind; uid: string; onAnswered: () => void }) {
  const toast = useToast();
  const { refresh } = useActivity();
  const { data: items, loading, reload, setData } = useQuery(`received:${kind}:${uid}`, () => listReceived(kind));
  const [show, setShow] = useState<"waiting" | "all">("waiting");
  const [busy, setBusy] = useState<string | null>(null);
  const text = TEXT[kind];

  const answer = async (r: ProjectRequest, status: "approved" | "accepted" | "declined") => {
    setBusy(r.id);
    try {
      await answerRequest(kind, r.id, status);
      setData((list) => list.map((x) => (x.id === r.id ? { ...x, status } : x)));
      toast(status === "declined" ? "Declined." : text.done, "success");
      onAnswered();
      refresh();
    } catch (e) {
      toast(errorMessage(e, "Couldn't update the request."), "error");
    } finally {
      setBusy(null);
    }
  };

  const shown = (items || []).filter((r) => show === "all" || isWaiting(r));
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-fog text-sm max-w-2xl">{text.intro}</p>
        <FilterChips options={[{ id: "waiting", label: text.waiting }, { id: "all", label: "All" }]} value={show} onChange={setShow} label="Which requests" />
      </div>
      {loading ? (
        <ListSkeleton count={2} />
      ) : !items ? (
        <ErrorState title="Couldn't load the requests." onRetry={reload} />
      ) : shown.length === 0 ? (
        <EmptyState icon={text.icon}>{items.length === 0 ? text.empty : "Nothing waiting. You're all caught up."}</EmptyState>
      ) : (
        <ul className="space-y-3">
          {shown.map((r) => (
            <RequestCard
              key={r.id}
              request={r}
              kind={kind}
              actions={
                isWaiting(r) && (
                  <>
                    <Button size="sm" disabled={busy === r.id} onClick={() => answer(r, text.yes)}>
                      <Check className="w-4 h-4" /> {text.yesLabel}
                    </Button>
                    <Button variant="ghost" size="sm" disabled={busy === r.id} onClick={() => answer(r, "declined")}>
                      <X className="w-4 h-4" /> Decline
                    </Button>
                  </>
                )
              }
            />
          ))}
        </ul>
      )}
    </section>
  );
}
