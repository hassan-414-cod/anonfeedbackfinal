"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FolderOpen, Loader2, Search, Upload } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import Gate from "@/components/Gate";
import OwnerProjectRow from "@/components/OwnerProjectRow";

type Filter = "all" | "public" | "private" | "sale";

/** My projects: everything I uploaded, with the owner controls for each one. */
export default function DashboardPage() {
  const { user, loading: authLoading, toast } = useAuth();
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
  }, [load]);

  const stats = useMemo(
    () => [
      { label: "Projects", value: projects.length },
      { label: "Public", value: projects.filter((p) => p.visibility !== "private").length },
      { label: "For sale", value: projects.filter((p) => p.for_sale).length },
      { label: "Likes", value: projects.reduce((n, p) => n + (p.upvotes || 0), 0) },
      { label: "Comments", value: projects.reduce((n, p) => n + (p.feedback_count || 0), 0) },
    ],
    [projects],
  );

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
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">My projects</h1>
          <p className="text-fog mt-1">Everything you&apos;ve uploaded. Choose who sees each one, whether it&apos;s for sale, and who can download it.</p>
        </div>
        <Link href="/projects?tab=new" className="btn btn-acid self-start sm:self-auto">
          <Upload className="w-4 h-4" /> Upload project
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="card px-4 py-3">
            <div className="text-2xl font-black">{loading ? "–" : s.value}</div>
            <div className="mono text-[10px] uppercase tracking-widest text-fog">{s.label}</div>
          </div>
        ))}
      </div>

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
      )}
    </div>
  );
}
