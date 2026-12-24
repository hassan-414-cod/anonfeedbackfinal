"use client";

import { RefreshCw, Trophy } from "lucide-react";
import PersonLink from "@/components/person/PersonLink";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui/Feedback";
import { Page, PageHeader } from "@/components/ui/Page";
import { Tabs } from "@/components/ui/Tabs";
import { useQuery } from "@/hooks/use-query";
import { oneOf, useUrlState } from "@/hooks/use-url-state";
import { useAuth } from "@/lib/auth-context";
import { handleOf } from "@/lib/person";
import { cn } from "@/lib/utils";
import { getLeaderboard } from "@/services/community";

const BOARDS = {
  builder: { score: "builder_score", empty: "Upload a project and earn likes to appear here.", action: { href: "/projects?tab=new", label: "Upload a project" } },
  reviewer: { score: "reviewer_score", empty: "Give feedback that gets marked helpful to appear here.", action: { href: "/feed", label: "Review something" } },
} as const;
const MEDAL = ["bg-acid text-on-acid", "bg-zinc-200 text-black", "bg-orange-400 text-black"];

export default function LeaderboardView() {
  const { userProfile } = useAuth();
  const url = useUrlState();
  const by = oneOf(["builder", "reviewer"], url.get("by"));
  const { data: people, loading, reload } = useQuery(`leaderboard:${by}`, () => getLeaderboard(by));
  const board = BOARDS[by];
  const me = handleOf(userProfile);

  return (
    <Page narrow>
      <PageHeader
        eyebrow={<><Trophy className="w-3 h-3" aria-hidden /> rep, not followers</>}
        title="Leaderboard"
        intro="The people whose projects and feedback others value most."
        action={<Button variant="ghost" onClick={reload}><RefreshCw className="w-4 h-4" /> Refresh</Button>}
      />
      <div className="mb-6">
        <Tabs
          label="Leaderboard"
          value={by}
          onChange={(id) => url.set({ by: id === "builder" ? "" : id })}
          tabs={[{ id: "builder", label: "Top builders" }, { id: "reviewer", label: "Top reviewers" }]}
        />
      </div>
      {loading ? (
        <ListSkeleton count={6} />
      ) : !people ? (
        <ErrorState title="Couldn't load the leaderboard." onRetry={reload} />
      ) : people.length === 0 ? (
        <EmptyState icon={Trophy} title="Nobody on the board yet" action={<ButtonLink href={board.action.href}>{board.action.label}</ButtonLink>}>
          {board.empty}
        </EmptyState>
      ) : (
        <ol className="card divide-y divide-line overflow-hidden">
          {people.map((p, i) => (
            <li key={p.id} className={cn("p-4 sm:px-6 flex items-center gap-3 sm:gap-5", me === p.id && "bg-acid/5")}>
              <span className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mono font-black shrink-0", MEDAL[i] || "bg-panel-2 text-fog")}>
                {i + 1}
              </span>
              <PersonLink person={p} size={36} className="flex-grow" />
              {me === p.id && <span className="chip text-acid border-acid/50">you</span>}
              <span className="text-right shrink-0">
                <span className="block mono text-[9px] uppercase tracking-widest text-fog">score</span>
                <span className="block text-2xl font-black text-acid">{p[board.score] ?? 0}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </Page>
  );
}
