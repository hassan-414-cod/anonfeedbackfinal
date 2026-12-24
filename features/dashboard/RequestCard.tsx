import Link from "next/link";
import type { ReactNode } from "react";
import { Check, X } from "lucide-react";
import PersonLink from "@/components/person/PersonLink";
import { MessageButton } from "@/components/person/PersonActions";
import { formatPrice, timeAgo } from "@/lib/format";
import type { ProjectRequest, RequestKind } from "@/types";

export const isWaiting = (r: ProjectRequest) => r.status === "pending" || r.status === "new";

function StatusChip({ request, sent }: { request: ProjectRequest; sent?: boolean }) {
  if (isWaiting(request)) {
    return <span className="chip text-amber-300 border-amber-400/40">{request.status === "new" && !sent ? "new" : "waiting"}</span>;
  }
  if (request.status === "declined") return <span className="chip"><X className="w-3 h-3" aria-hidden /> declined</span>;
  return <span className="chip text-acid border-acid/40"><Check className="w-3 h-3" aria-hidden /> {request.status}</span>;
}

/** A download request or an offer, seen by its receiver or (`sent`) by the person who made it. */
export default function RequestCard({ request: r, kind, sent, actions }: { request: ProjectRequest; kind: RequestKind; sent?: boolean; actions?: ReactNode }) {
  const verb = kind === "download" ? (sent ? "You asked to download" : "wants to download") : sent ? "You offered to buy" : "wants to buy";
  return (
    <li className="card p-5 flex flex-col md:flex-row md:items-start gap-4">
      <div className="flex-1 min-w-0 space-y-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <PersonLink person={r.person} size={36} />
          <span className="mono text-[11px] text-fog">{timeAgo(r.created_at)}</span>
          <StatusChip request={r} sent={sent} />
        </div>
        <p className="text-sm break-words">
          {verb}{" "}
          {r.project ? (
            <Link href={`/project/${r.project.id}`} className="font-bold hover:text-acid">{r.project.title}</Link>
          ) : (
            <span className="text-fog">a deleted project</span>
          )}
          {kind === "buy" && (
            <span className="text-fog">
              {" "}· offer{" "}
              <span className="font-bold text-paper">
                {r.offer != null ? formatPrice(r.offer, r.currency) : `asking price (${formatPrice(r.project?.price, r.project?.currency)})`}
              </span>
            </span>
          )}
        </p>
        {r.message ? (
          <p className="text-sm text-paper/90 border-l-2 border-line pl-3 whitespace-pre-wrap break-words">{r.message}</p>
        ) : (
          <p className="text-xs text-fog">No message.</p>
        )}
      </div>
      <div className="flex flex-wrap gap-2 shrink-0">
        {actions}
        <MessageButton person={r.person} size="sm" />
      </div>
    </li>
  );
}
