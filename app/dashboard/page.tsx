"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, FolderOpen, Inbox, Loader2, Search, Tag, Upload, X } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { formatPrice, timeAgo } from "@/lib/helpers";
import Gate from "@/components/Gate";
import OwnerProjectRow from "@/components/OwnerProjectRow";
import { MessageButton, PersonLink } from "@/components/PersonBits";

type Tab = "projects" | "requests" | "buyers";
type Filter = "all" | "public" | "private" | "sale";

/** My projects dashboard: my uploads and how they're doing, download requests, and buyers. */
function DashboardContent() {
  const { user, loading: authLoading, toast } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  const tab: Tab = params.get("tab") === "requests" ? "requests" : params.get("tab") === "buyers" ? "buyers" : "projects";

  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const { projects } = await api("/me/projects");
      setProjects(projects);
    } catch (e) {
      console.error(e);
      toast("Couldn't load your projects.", "error");
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    load();
  }, [load, tab]); // refresh counts when coming back from a request tab

  const sum = (k: string) => projects.reduce((n, p) => n + (p[k] || 0), 0);
  const stats = [
    { label: "Projects", value: projects.length },
    { label: "Views", value: sum("views") },
    { label: "Likes", value: sum("upvotes") },
    { label: "Comments", value: sum("feedback_count") },
    { label: "Downloads", value: sum("downloads") },
    { label: "For sale", value: projects.filter((p) => p.for_sale).length },
  ];
  const pendingRequests = sum("download_requests_pending");
  const newBuyers = sum("buy_requests_new");

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return projects.filter((p) => {
      const okFilter =
        filter === "all" ? true : filter === "private" ? p.visibility === "private" : filter === "public" ? p.visibility !== "private" : p.for_sale;
      const okSearch = !term || [p.title, p.description, p.category].filter(Boolean).some((s: string) => s.toLowerCase().includes(term));
      return okFilter && okSearch;
    });
  }, [projects, filter, q]);

  if (!user) return <Gate message={authLoading ? "" : "Log in to see and manage your projects."} />;

  const tabs: { id: Tab; label: string; badge?: number }[] = [
    { id: "projects", label: "My projects" },
    { id: "requests", label: "Download requests", badge: pendingRequests },
    { id: "buyers", label: "Buyers", badge: newBuyers },
  ];
  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "public", label: "Public" },
    { id: "private", label: "Hidden" },
    { id: "sale", label: "For sale" },
  ];

  return (
    <div className="w-full flex-grow flex flex-col px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Dashboard</h1>
          <p className="text-fog mt-1">Your projects, how they&apos;re doing, and who wants to download or buy them.</p>
        </div>
        <Link href="/projects?tab=new" className="btn btn-acid self-start sm:self-auto">
          <Upload className="w-4 h-4" /> Upload project
        </Link>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="card px-4 py-3">
            <div className="text-2xl font-black">{loading ? "–" : s.value}</div>
            <div className="mono text-[10px] uppercase tracking-widest text-fog">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-1 p-1 rounded-xl bg-panel border border-line w-fit max-w-full overflow-x-auto scrollbar-hide" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => router.replace(t.id === "projects" ? "/dashboard" : `/dashboard?tab=${t.id}`, { scroll: false })}
            className={`px-4 h-9 rounded-lg text-sm font-bold whitespace-nowrap flex items-center gap-2 ${tab === t.id ? "bg-acid text-on-acid" : "text-fog hover:text-paper"}`}
          >
            {t.label}
            {!!t.badge && (
              <span className={`min-w-5 h-5 px-1 rounded-full text-[11px] flex items-center justify-center ${tab === t.id ? "bg-black/20" : "bg-alert text-white"}`}>
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === "projects" && (
        <>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-fog" />
              <input value={q} onChange={(e) => setQ(e.target.value)} className="field !pl-11" placeholder="Search your projects" aria-label="Search your projects" />
            </div>
            <div className="flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  aria-pressed={filter === f.id}
                  className={`chip ${filter === f.id ? "text-acid border-acid/50" : "hover:text-paper"}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="py-16 flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-acid" />
            </div>
          ) : shown.length === 0 ? (
            <div className="card border-dashed py-14 px-6 text-center">
              <FolderOpen className="w-10 h-10 text-fog mx-auto mb-3" />
              <p className="text-fog mb-5">
                {projects.length === 0 ? "You haven't uploaded any projects yet." : "No projects match this filter."}
              </p>
              {projects.length === 0 && (
                <Link href="/projects?tab=new" className="btn btn-acid">Upload your first project</Link>
              )}
            </div>
          ) : (
            <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {shown.map((p) => (
                <OwnerProjectRow
                  key={p.id}
                  project={p}
                  onChange={(np) => setProjects((list) => list.map((x) => (x.id === np.id ? np : x)))}
                  onDelete={(id) => setProjects((list) => list.filter((x) => x.id !== id))}
                />
              ))}
            </ul>
          )}
        </>
      )}

      {tab === "requests" && <RequestList kind="download" />}
      {tab === "buyers" && <RequestList kind="buy" />}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/** Download requests or buyer offers on my projects. */
function RequestList({ kind }: { kind: "download" | "buy" }) {
  const { toast } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [onlyOpen, setOnlyOpen] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const openStatus = kind === "download" ? "pending" : "new";
  const base = kind === "download" ? "download-requests" : "buy-requests";

  useEffect(() => {
    setLoading(true);
    (async () => {
      try {
        const { requests } = await api(`/me/${base}`);
        setItems(requests);
      } catch (e) {
        console.error(e);
        toast("Couldn't load requests.", "error");
      } finally {
        setLoading(false);
      }
    })();
  }, [base, toast]);

  const answer = async (r: any, status: string) => {
    setBusyId(r.id);
    try {
      await api(`/${base}/${r.id}`, { method: "PATCH", json: { status } });
      setItems((list) => list.map((x) => (x.id === r.id ? { ...x, status } : x)));
      toast(
        status === "approved"
          ? "Approved. They can download the file now."
          : status === "accepted"
            ? "Offer accepted. Agree payment and hand-over with the buyer."
            : "Declined.",
        "success",
      );
    } catch (e: any) {
      toast(e?.message || "Couldn't update the request.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const shown = onlyOpen ? items.filter((r) => r.status === openStatus) : items;
  const yes = kind === "download" ? "approved" : "accepted";

  const statusChip = (s: string) => {
    if (s === openStatus) return <span className="chip text-amber-300 border-amber-400/40">{kind === "download" ? "waiting" : "new"}</span>;
    if (s === yes) return <span className="chip text-acid border-acid/40"><Check className="w-3 h-3" /> {s}</span>;
    return <span className="chip text-fog"><X className="w-3 h-3" /> declined</span>;
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-fog text-sm max-w-2xl">
          {kind === "download"
            ? "People asking to download files you set to “Download on request”. Approve to let them download."
            : "People who want to buy your projects that are for sale. Accept an offer, then agree payment and hand-over with the buyer."}
        </p>
        <div className="flex gap-2">
          <button onClick={() => setOnlyOpen(true)} aria-pressed={onlyOpen} className={`chip ${onlyOpen ? "text-acid border-acid/50" : "hover:text-paper"}`}>
            {kind === "download" ? "Waiting" : "New"}
          </button>
          <button onClick={() => setOnlyOpen(false)} aria-pressed={!onlyOpen} className={`chip ${!onlyOpen ? "text-acid border-acid/50" : "hover:text-paper"}`}>
            All
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-acid" />
        </div>
      ) : shown.length === 0 ? (
        <div className="card border-dashed py-14 px-6 text-center">
          {kind === "download" ? <Inbox className="w-10 h-10 text-fog mx-auto mb-3" /> : <Tag className="w-10 h-10 text-fog mx-auto mb-3" />}
          <p className="text-fog">
            {items.length === 0
              ? kind === "download"
                ? "No download requests yet. Set a project's file to “Download on request” to get them."
                : "No buyers yet. Put a project up for sale to get offers."
              : "Nothing waiting. You're all caught up."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((r) => (
            <li key={r.id} className="card p-5 flex flex-col md:flex-row md:items-start gap-4">
              <div className="flex-1 min-w-0 space-y-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <PersonLink person={r.person} size={36} />
                  <span className="mono text-[11px] text-fog">{timeAgo(r.created_at)}</span>
                  {statusChip(r.status)}
                </div>
                <div className="text-sm">
                  {kind === "download" ? "wants to download " : "wants to buy "}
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
                </div>
                {r.message ? (
                  <p className="text-sm text-paper/90 border-l-2 border-line pl-3 whitespace-pre-wrap break-words">{r.message}</p>
                ) : (
                  <p className="text-xs text-fog">No message.</p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                {r.status === openStatus && (
                  <>
                    <button disabled={busyId === r.id} onClick={() => answer(r, yes)} className="btn btn-acid h-9 !px-3 !text-xs">
                      <Check className="w-4 h-4" /> {kind === "download" ? "Approve" : "Accept"}
                    </button>
                    <button disabled={busyId === r.id} onClick={() => answer(r, "declined")} className="btn btn-ghost h-9 !px-3 !text-xs">
                      <X className="w-4 h-4" /> Decline
                    </button>
                  </>
                )}
                {r.person?.handle && <MessageButton handle={r.person.handle} projectId={r.project?.id} className="btn btn-ghost h-9 !px-3 !text-xs" />}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="py-24 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-acid" /></div>}>
      <DashboardContent />
    </Suspense>
  );
}
