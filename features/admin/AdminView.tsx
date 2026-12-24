"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState, ListSkeleton, PageMessage } from "@/components/ui/Feedback";
import { Page, PageHeader, StatTiles } from "@/components/ui/Page";
import Gate from "@/features/auth/Gate";
import { useQuery } from "@/hooks/use-query";
import { useAuth } from "@/lib/auth-context";
import { useConfirm } from "@/lib/confirm-context";
import { errorMessage, timeAgo } from "@/lib/format";
import { getAdminStats, listOpenReports, resolveReport } from "@/services/community";
import type { AdminStats, Report, ReportTarget } from "@/types";

const TILES: [keyof AdminStats, string][] = [
  ["accounts", "Accounts"],
  ["projects", "Projects"],
  ["feedback", "Reviews"],
  ["messages", "Chat messages"],
  ["pro_users", "Pro users"],
  ["open_reports", "Open reports"],
];
const TARGET: Record<ReportTarget, string> = { project: "project", feedback: "comment", message: "room message", direct_message: "direct message" };
type Action = "dismiss" | "hide" | "hide_and_ban";
const DONE: Record<Action, string> = { dismiss: "Report dismissed.", hide: "Content hidden.", hide_and_ban: "Content hidden and author banned." };

/** Reports from the community, for moderators and admins. The server checks the role on every call. */
export default function AdminView() {
  const { user, toast } = useAuth();
  const confirm = useConfirm();
  const stats = useQuery(user && `admin-stats:${user.uid}`, getAdminStats);
  const reports = useQuery(user && `admin-reports:${user.uid}`, listOpenReports);
  const [busy, setBusy] = useState<string | null>(null);

  if (!user) return <Gate message="Staff only. Log in with a moderator account." />;
  if ([401, 403].includes(reports.error?.status || 0)) {
    return <PageMessage title="Not allowed" action={<ButtonLink href="/">Go home</ButtonLink>}>This area is for moderators and admins.</PageMessage>;
  }

  const act = async (r: Report, action: Action) => {
    if (action === "hide_and_ban") {
      const yes = await confirm({
        title: "Hide this and ban its author?",
        message: `${r.author_handle || "The author"} won't be able to use their account any more.`,
        confirm: "Hide and ban",
        danger: true,
      });
      if (!yes) return;
    }
    setBusy(r.id);
    try {
      await resolveReport(r.id, action);
      reports.setData((list) => list.filter((x) => x.id !== r.id));
      stats.reload();
      toast(DONE[action], "success");
    } catch (e) {
      toast(errorMessage(e, "That didn't work. Try again."), "error");
    } finally {
      setBusy(null);
    }
  };

  return (
    <Page className="max-w-5xl mx-auto">
      <PageHeader eyebrow={<><ShieldCheck className="w-3.5 h-3.5" aria-hidden /> staff</>} title="Moderation" />
      <StatTiles className="grid-cols-2 md:grid-cols-3 mb-10" stats={TILES.map(([key, label]) => ({ label, value: stats.data?.[key] ?? "–" }))} />
      <h2 className="text-xl font-black mb-3">Open reports</h2>
      {reports.loading ? (
        <ListSkeleton count={3} />
      ) : !reports.data ? (
        <ErrorState title="Couldn't load the reports." onRetry={reports.reload} />
      ) : reports.data.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="Nothing to review">Quiet day.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {reports.data.map((r) => (
            <li key={r.id} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="chip">{TARGET[r.target_type] || r.target_type}</span>
                <span className="chip text-alert border-alert/40">{r.reason}</span>
                <span className="mono text-[11px] text-fog">{timeAgo(r.created_at)}{r.author_handle && ` · by ${r.author_handle}`}</span>
              </div>
              <p className="text-sm whitespace-pre-wrap break-words mb-4">{r.preview ?? "(content already removed)"}</p>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="ghost" size="sm" disabled={busy === r.id} onClick={() => act(r, "dismiss")}>Dismiss</Button>
                <Button variant="ghost" size="sm" disabled={busy === r.id} onClick={() => act(r, "hide")}>Hide content</Button>
                <Button variant="alert" size="sm" disabled={busy === r.id} onClick={() => act(r, "hide_and_ban")}>Hide + ban author</Button>
                {r.project_id && (
                  <Link href={`/project/${r.project_id}`} className="text-xs font-bold text-fog hover:text-acid inline-flex items-center gap-1 ml-auto">
                    Open project <ExternalLink className="w-3 h-3" aria-hidden />
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
