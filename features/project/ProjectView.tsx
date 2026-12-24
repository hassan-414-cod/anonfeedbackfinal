"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowBigDown, Download, ExternalLink, Eye, Flag, Heart, Lock, MessageSquare, Pencil, Share2, type LucideIcon } from "lucide-react";
import { ConnectButton, MessageButton } from "@/components/person/PersonActions";
import PersonLink from "@/components/person/PersonLink";
import EditProjectDialog from "@/components/project/EditProjectDialog";
import { CategoryBadge } from "@/components/project/ProjectBadges";
import ReportDialog, { type Reported } from "@/components/ReportDialog";
import { Button, ButtonLink, buttonClass } from "@/components/ui/Button";
import { EmptyState, ErrorState, ListSkeleton, PageMessage, Skeleton } from "@/components/ui/Feedback";
import { BackLink, Page } from "@/components/ui/Page";
import { useActivity } from "@/features/activity/activity-context";
import { useQuery } from "@/hooks/use-query";
import { useShare } from "@/hooks/use-share";
import { useAuth } from "@/lib/auth-context";
import { timeAgo } from "@/lib/format";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";
import { countView, getProject, listFeedback } from "@/services/projects";
import type { Feedback, Project } from "@/types";
import DownloadControl from "./DownloadControl";
import FeedbackForm from "./FeedbackForm";
import FeedbackList from "./FeedbackList";
import FilePreview from "./FilePreview";
import SaleCard from "./SaleCard";

export default function ProjectView({ id }: { id: string }) {
  const { user, viewer, openAuth } = useAuth();
  const { markFeedbackSeen } = useActivity();
  const share = useShare();
  const project = useQuery(viewer && `project:${id}:${viewer}`, () => getProject(id));
  const feedback = useQuery(viewer && `feedback:${id}:${viewer}`, () => listFeedback(id));
  const [reported, setReported] = useState<Reported | null>(null);
  const [editing, setEditing] = useState(false);

  const p = project.data;
  const { setData } = project;
  const change = useCallback((changes: Partial<Project>) => setData((prev) => ({ ...prev, ...changes })), [setData]);

  // One view per visit; the server ignores the owner's own.
  const isOwner = !!user && !!p?.is_owner;
  const loadedId = p?.id;
  useEffect(() => {
    if (!loadedId || isOwner) return;
    countView(loadedId)
      .then(({ views }) => change({ views }))
      .catch(() => {}); // only a counter
  }, [loadedId, isOwner, change]);

  const count = feedback.data?.length;
  useEffect(() => {
    if (loadedId && isOwner && count !== undefined) markFeedbackSeen(loadedId, count);
  }, [loadedId, isOwner, count, markFeedbackSeen]);

  useEffect(() => {
    if (p?.title) document.title = `${p.title} · ${SITE_NAME}`;
  }, [p?.title]);

  if (project.loading) {
    return (
      <Page>
        <Skeleton className="h-5 w-32 mb-8" />
        <div className="card overflow-hidden" role="status">
          <span className="sr-only">Loading project</span>
          <Skeleton className="h-56 rounded-none" />
          <div className="p-6 sm:p-10 space-y-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-4/5" />
          </div>
        </div>
      </Page>
    );
  }
  if (!p) {
    if (project.error?.status && project.error.status !== 404) {
      return <Page><ErrorState title="Couldn't load this project." message={project.error.message} onRetry={project.reload} /></Page>;
    }
    return (
      <PageMessage code="404" title="Project not found" action={<ButtonLink href="/feed">Explore projects</ButtonLink>}>
        It may be hidden, or deleted by its owner.
      </PageMessage>
    );
  }

  const shareProject = () => share({ title: p.title, url: window.location.href.split("#")[0] });
  const report = (target: Reported) => (user ? setReported(target) : openAuth("login"));
  const owner = p.owner || { anonymous_handle: p.owner_handle };

  const posted = (f: Feedback) => {
    feedback.setData((list) => [f, ...list]);
    change({ upvotes: (p.upvotes || 0) + (f.vote === "up" ? 1 : 0), downvotes: (p.downvotes || 0) + (f.vote === "down" ? 1 : 0) });
  };

  return (
    <Page>
      <BackLink href="/feed">Explore projects</BackLink>

      <article className="card overflow-hidden mb-8">
        {p.file_name || p.file_url ? (
          <FilePreview project={p} action={<DownloadControl project={p} onChange={change} />} />
        ) : (
          p.cover_image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.cover_image_url} alt="" referrerPolicy="no-referrer" className="w-full h-64 sm:h-96 object-cover" />
          )
        )}

        <div className="p-5 sm:p-10">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <CategoryBadge category={p.category} />
            {p.visibility === "private" && (
              <span className="chip text-amber-300 border-amber-400/40"><Lock className="w-3 h-3" aria-hidden /> only you can see this</span>
            )}
            <span className="mono text-[11px] text-fog">{timeAgo(p.created_at)}</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 mb-6">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight break-words min-w-0">{p.title}</h1>
            <div className="flex flex-wrap gap-2 shrink-0">
              {p.link_or_file_url && (
                <a href={p.link_or_file_url} target="_blank" rel="noopener noreferrer" className={buttonClass()}>
                  <ExternalLink className="h-4 w-4" aria-hidden /> Open link
                </a>
              )}
              <Button variant="ghost" onClick={shareProject}><Share2 className="w-4 h-4" /> Share</Button>
              {isOwner ? (
                <Button variant="ghost" onClick={() => setEditing(true)}><Pencil className="w-4 h-4" /> Edit</Button>
              ) : (
                <Button variant="ghost" className="text-alert" onClick={() => report({ type: "project", id: p.id, projectId: p.id })}>
                  <Flag className="w-4 h-4" /> Report
                </Button>
              )}
            </div>
          </div>

          {p.description && <p className="text-lg text-paper/90 mb-6 max-w-3xl leading-relaxed whitespace-pre-wrap break-words">{p.description}</p>}
          {p.code_snippet && (
            <pre tabIndex={0} aria-label="Code" className="mono text-sm bg-ink border border-line rounded-xl p-4 overflow-x-auto mb-6 max-h-96">
              <code>{p.code_snippet}</code>
            </pre>
          )}

          <ul className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-dashed border-line pt-6">
            <Stat icon={Heart} value={p.upvotes} label="likes" className="text-pink-300" />
            <Stat icon={ArrowBigDown} value={p.downvotes} label="needs work" />
            <Stat icon={MessageSquare} value={count ?? p.feedback_count} label="comments" />
            <Stat icon={Eye} value={p.views} label="views" />
            {p.file_name && <Stat icon={Download} value={p.downloads} label="downloads" />}
          </ul>
        </div>
      </article>

      <div className={cn("grid gap-5 mb-12", p.for_sale && "md:grid-cols-2")}>
        <section className="card p-6" aria-label="Shared by">
          <div className="mono text-[10px] uppercase tracking-widest text-fog mb-4">Shared by</div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <PersonLink person={owner} size={48} />
            {!isOwner && (
              <div className="flex flex-wrap gap-2">
                <ConnectButton person={owner} size="sm" />
                <MessageButton person={owner} size="sm" />
              </div>
            )}
          </div>
          {owner.bio && <p className="text-sm text-fog mt-4 line-clamp-3">{owner.bio}</p>}
        </section>
        {p.for_sale && <SaleCard project={p} onChange={change} />}
      </div>

      <section className="mb-12 scroll-mt-24" id="feedback">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-6">
          Feedback {count !== undefined && <span className="text-acid mono">({count})</span>}
        </h2>
        {!user && (
          <div className="card p-8 text-center mb-10 border-acid/30">
            <p className="text-xl font-black mb-4">Log in to like, comment and give feedback.</p>
            <Button onClick={() => openAuth("signup")}>Create an account</Button>
          </div>
        )}
        {feedback.loading ? (
          <ListSkeleton count={2} />
        ) : !feedback.data ? (
          <ErrorState title="Couldn't load the comments." onRetry={feedback.reload} />
        ) : (
          <>
            {user && !isOwner &&
              (feedback.data.some((f) => f.is_mine) ? (
                <p className="card p-5 mb-10 border-acid/30 text-sm text-fog">You&apos;ve reviewed this project. Thanks for the honesty.</p>
              ) : (
                <FeedbackForm projectId={p.id} onPosted={posted} />
              ))}
            {feedback.data.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title="No feedback yet"
                action={isOwner && <Button onClick={shareProject}><Share2 className="w-4 h-4" /> Share project</Button>}
              >
                {isOwner ? "Share your project to get it reviewed." : "Be the first to say what you think."}
              </EmptyState>
            ) : (
              <FeedbackList
                feedback={feedback.data}
                isOwner={isOwner}
                onReport={(fid) => report({ type: "feedback", id: fid, projectId: p.id })}
                onHelpful={(fid) => feedback.setData((list) => list.map((f) => (f.id === fid ? { ...f, marked_helpful: true } : f)))}
              />
            )}
          </>
        )}
      </section>

      {reported && <ReportDialog target={reported} onClose={() => setReported(null)} />}
      {editing && <EditProjectDialog project={p} onSaved={change} onClose={() => setEditing(false)} />}
    </Page>
  );
}

function Stat({ icon: Icon, value = 0, label, className }: { icon: LucideIcon; value?: number; label: string; className?: string }) {
  return (
    <li className={cn("flex items-center gap-2 text-fog", className)}>
      <Icon className="w-5 h-5" aria-hidden />
      <span className={cn("text-2xl font-black", !className && "text-paper")}>{value}</span>
      <span className="text-sm text-fog">{label}</span>
    </li>
  );
}
