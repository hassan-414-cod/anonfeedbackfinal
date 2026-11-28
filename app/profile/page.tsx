"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowBigDown, ArrowBigUp, Loader2, RefreshCw, Star } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { timeAgo } from "@/lib/helpers";
import Gate from "@/components/Gate";
import ProfileHeader from "@/components/ProfileHeader";
import OwnerProjectRow from "@/components/OwnerProjectRow";

export default function ProfilePage() {
  const { user, userProfile, loading: authLoading, refreshProfile, toast } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"projects" | "reviews">("projects");
  const [filter, setFilter] = useState<"all" | "public" | "private" | "sale">("all");
  const [burning, setBurning] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const [{ projects }, { feedback }] = await Promise.all([api("/me/projects"), api("/me/feedback")]);
      setProjects(projects);
      setReviews(feedback);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const newHandle = async () => {
    if (!window.confirm("Get a new random handle? Your projects and reviews will show the new one.")) return;
    setBurning(true);
    try {
      await api("/me/handle", { method: "POST" });
      await refreshProfile();
      toast("New handle assigned.", "success");
    } catch {
      toast("Couldn't change your handle.", "error");
    } finally {
      setBurning(false);
    }
  };

  if (!user) return <Gate message="Log in to see your profile." />;
  if (authLoading || !userProfile) {
    return (
      <div className="py-24 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-acid" />
      </div>
    );
  }

  const me = { ...userProfile, projects_count: projects.filter((p) => p.visibility !== "private").length };
  const shown = projects.filter((p) =>
    filter === "all" ? true : filter === "private" ? p.visibility === "private" : filter === "public" ? p.visibility !== "private" : p.for_sale,
  );

  return (
    <div className="w-full flex-grow flex flex-col px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <ProfileHeader person={me} isMe />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-1 p-1 rounded-xl bg-panel border border-line" role="tablist">
          {(["projects", "reviews"] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`px-4 h-9 rounded-lg text-sm font-bold ${tab === t ? "bg-acid text-on-acid" : "text-fog hover:text-paper"}`}
            >
              {t === "projects" ? `My projects (${projects.length})` : `Feedback I gave (${reviews.length})`}
            </button>
          ))}
        </div>
        {tab === "projects" && (
          <div className="flex flex-wrap gap-2">
            {(["all", "public", "private", "sale"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`chip ${filter === f ? "text-acid border-acid/50" : "hover:text-paper"}`}
              >
                {f === "sale" ? "for sale" : f === "private" ? "hidden" : f}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-acid" />
        </div>
      ) : tab === "projects" ? (
        shown.length === 0 ? (
          <div className="card border-dashed p-10 text-center text-fog">
            {projects.length === 0 ? "You haven't shared any projects yet. " : "Nothing matches this filter. "}
            <Link href="/projects?tab=new" className="text-acid font-bold hover:underline">Upload a project</Link>
          </div>
        ) : (
          <ul className="grid lg:grid-cols-2 gap-4">
            {shown.map((p) => (
              <OwnerProjectRow
                key={p.id}
                project={p}
                onChange={(np) => setProjects((list) => list.map((x) => (x.id === np.id ? np : x)))}
                onDelete={(id) => setProjects((list) => list.filter((x) => x.id !== id))}
              />
            ))}
          </ul>
        )
      ) : reviews.length === 0 ? (
        <div className="card border-dashed p-10 text-center text-fog">
          You haven&apos;t given feedback yet. <Link href="/feed" className="text-acid font-bold hover:underline">Explore projects</Link>
        </div>
      ) : (
        <ul className="grid lg:grid-cols-2 gap-4">
          {reviews.map((fb) => (
            <li key={fb.id} className="card p-5">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center ${fb.vote === "up" ? "bg-acid/15 text-acid" : "bg-alert/15 text-alert"}`}>
                    {fb.vote === "up" ? <ArrowBigUp className="w-5 h-5" /> : <ArrowBigDown className="w-5 h-5" />}
                  </div>
                  <Link href={`/project/${fb.project_id}`} className="font-bold truncate hover:text-acid">{fb.project_title || "Project"}</Link>
                </div>
                <span className="mono text-[11px] text-fog shrink-0">{timeAgo(fb.created_at)}</span>
              </div>
              {fb.has_text ? (
                <p className="text-sm text-paper/90 line-clamp-3">&quot;{fb.whats_good || fb.whats_improvable || fb.suggested_next_step}&quot;</p>
              ) : (
                <p className="mono text-xs text-fog">voted without a comment</p>
              )}
              {fb.marked_helpful && (
                <span className="mt-3 mono text-[10px] uppercase tracking-widest bg-acid text-on-acid px-2 py-1 rounded inline-flex items-center gap-1 font-bold">
                  <Star className="w-3 h-3" /> Marked helpful
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="card p-5 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="text-fog">
          Your anonymous handle is <span className="mono text-paper">{userProfile.anonymous_handle}</span>
          {userProfile.identity_mode === "named" ? ". People see your name instead." : ". This is what people see."}
        </div>
        <button onClick={newHandle} disabled={burning} className="chip hover:text-alert hover:border-alert/50">
          <RefreshCw className={`w-3 h-3 ${burning ? "animate-spin" : ""}`} /> new random handle
        </button>
      </div>
    </div>
  );
}
