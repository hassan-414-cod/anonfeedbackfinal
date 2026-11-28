"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, Eye, EyeOff, Heart, Inbox, Lock, MessageSquare, Tag, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { CURRENCIES, DOWNLOAD_OPTIONS, categoryTone, formatPrice, timeAgo } from "@/lib/helpers";

/**
 * One of my projects, with the controls only the owner gets:
 * who can see it, whether it's for sale, who can download the file, delete.
 */
export default function OwnerProjectRow({ project, onChange, onDelete }: { project: any; onChange: (p: any) => void; onDelete: (id: string) => void }) {
  const { toast } = useAuth();
  const [saleOpen, setSaleOpen] = useState(false);
  const [price, setPrice] = useState<string>(project.price != null ? String(project.price) : "");
  const [currency, setCurrency] = useState<string>(project.currency || "USD");

  const isPrivate = project.visibility === "private";
  const hasFile = !!(project.file_name || project.file_url);

  const stats = [
    { label: "Views", value: project.views || 0, icon: Eye, title: "Page views by other people" },
    { label: "Likes", value: project.upvotes || 0, icon: Heart, title: "Likes" },
    { label: "Comments", value: project.feedback_count || 0, icon: MessageSquare, title: "Feedback and comments" },
    { label: "Downloads", value: hasFile ? project.downloads || 0 : "–", icon: Download, title: hasFile ? "File downloads" : "No file attached" },
    {
      label: "Requests",
      value: project.download_requests_count ?? 0,
      icon: Inbox,
      alert: (project.download_requests_pending || 0) > 0,
      title: `${project.download_requests_pending || 0} waiting for your answer`,
    },
    {
      label: "Buyers",
      value: project.buy_requests_count ?? 0,
      icon: Tag,
      alert: (project.buy_requests_new || 0) > 0,
      title: `${project.buy_requests_new || 0} new offers`,
    },
  ];

  const patch = async (changes: Record<string, unknown>, msg: string) => {
    const before = project;
    onChange({ ...project, ...changes }); // optimistic
    try {
      await api(`/projects/${project.id}`, { method: "PATCH", json: changes });
      toast(msg, "success");
    } catch (e: any) {
      onChange(before);
      toast(e?.message || "Couldn't save that change.", "error");
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete "${project.title}"? This can't be undone.`)) return;
    try {
      await api(`/projects/${project.id}`, { method: "DELETE" });
      onDelete(project.id);
      toast("Project deleted.", "success");
    } catch {
      toast("Couldn't delete that project.", "error");
    }
  };

  return (
    <li className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <Link href={`/project/${project.id}`} className="group min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className={`mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md border ${categoryTone(project.category)}`}>
              {project.category}
            </span>
            {isPrivate && (
              <span className="chip text-amber-300 border-amber-400/40"><Lock className="w-3 h-3" /> only you</span>
            )}
            {project.for_sale && (
              <span className="chip text-acid border-acid/40"><Tag className="w-3 h-3" /> {formatPrice(project.price, project.currency)}</span>
            )}
          </div>
          <h3 className="text-lg font-bold group-hover:text-acid truncate">{project.title}</h3>
          <div className="mono text-[10px] uppercase tracking-wider text-fog mt-1">{timeAgo(project.created_at)}</div>
        </Link>
        <button onClick={remove} aria-label={`Delete ${project.title}`} className="text-fog hover:text-alert p-1 shrink-0">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* how it's doing */}
      <dl className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-px rounded-xl overflow-hidden border border-line bg-line text-center">
        {stats.map((s) => (
          <div key={s.label} className={`bg-panel px-2 py-2 ${s.alert ? "text-acid" : ""}`} title={s.title}>
            <dt className="flex items-center justify-center gap-1 mono text-[9px] uppercase tracking-widest text-fog">
              <s.icon className="w-3 h-3" /> {s.label}
            </dt>
            <dd className="text-lg font-black leading-tight">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 grid sm:grid-cols-3 gap-2">
        {/* visibility */}
        <button
          onClick={() => patch({ visibility: isPrivate ? "public" : "private" }, isPrivate ? "Project is now public." : "Project is now hidden. Only you can see it.")}
          className={`flex items-center gap-2 justify-center h-10 rounded-xl border text-xs font-bold transition-colors ${
            isPrivate ? "border-amber-400/40 text-amber-300 bg-amber-400/10" : "border-line text-paper hover:border-fog"
          }`}
        >
          {isPrivate ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {isPrivate ? "Hidden: make public" : "Public: hide it"}
        </button>

        {/* sale */}
        <button
          onClick={() => (project.for_sale ? patch({ for_sale: false }, "No longer for sale.") : setSaleOpen((o) => !o))}
          className={`flex items-center gap-2 justify-center h-10 rounded-xl border text-xs font-bold transition-colors ${
            project.for_sale ? "border-acid/40 text-acid bg-acid/10" : "border-line text-paper hover:border-fog"
          }`}
        >
          <Tag className="w-4 h-4" /> {project.for_sale ? "For sale: stop selling" : "Put up for sale"}
        </button>

        {/* downloads */}
        <select
          aria-label="Who can download the file"
          value={project.download_permission || "view_only"}
          onChange={(e) => patch({ download_permission: e.target.value }, "Download setting updated.")}
          className="field h-10 !py-0 !text-xs"
          disabled={!hasFile}
          title={!hasFile ? "No file attached" : undefined}
        >
          {DOWNLOAD_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.short}</option>
          ))}
        </select>
      </div>

      {saleOpen && !project.for_sale && (
        <form
          className="mt-3 flex flex-wrap items-end gap-2 p-3 rounded-xl border border-dashed border-line bg-ink/50"
          onSubmit={(e) => {
            e.preventDefault();
            patch({ for_sale: true, price: price ? Number(price) : null, currency }, "Listed for sale. Buyers' offers show up in your dashboard.");
            setSaleOpen(false);
          }}
        >
          <div className="flex-1 min-w-[8rem]">
            <label className="label" htmlFor={`price-${project.id}`}>Price</label>
            <input id={`price-${project.id}`} type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} className="field h-10 !py-0" placeholder="Leave blank for 'on request'" />
          </div>
          <select aria-label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)} className="field h-10 !w-24 !py-0">
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <button className="btn btn-acid h-10">List it</button>
        </form>
      )}
    </li>
  );
}
