"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Camera, Download, Eye, EyeOff, Heart, Inbox, Loader2, Lock, MessageSquare, Pencil, Tag, Trash2, X } from "lucide-react";
import { api, upload } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { CATEGORIES, CURRENCIES, DOWNLOAD_OPTIONS, categoryTone, formatPrice, timeAgo } from "@/lib/helpers";
import { MAX_COVER_MB, resizeToJpeg } from "@/lib/image";
import { ProjectCover } from "./ProjectCard";

/**
 * One of my projects on the dashboard. Looks like the Explore card (cover, field, title,
 * description) plus the owner-only parts: stats, who can see it, selling, downloads,
 * cover and delete.
 */
export default function OwnerProjectRow({ project, onChange, onDelete }: { project: any; onChange: (p: any) => void; onDelete: (id: string) => void }) {
  const { toast } = useAuth();
  const coverInput = useRef<HTMLInputElement>(null);
  const [saleOpen, setSaleOpen] = useState(false);
  const [price, setPrice] = useState<string>(project.price != null ? String(project.price) : "");
  const [currency, setCurrency] = useState<string>(project.currency || "USD");
  const [coverBusy, setCoverBusy] = useState(false);
  const [draft, setDraft] = useState<{ title: string; description: string; category: string } | null>(null); // open while editing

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

  const changeCover = async (f: File | undefined | null) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast("The cover has to be an image.", "error");
    if (f.size > MAX_COVER_MB * 1024 * 1024) return toast(`The cover image must be under ${MAX_COVER_MB}MB.`, "error");
    setCoverBusy(true);
    try {
      const form = new FormData();
      form.set("cover", await resizeToJpeg(f), "cover.jpg");
      const res = await upload<{ cover_image_url: string }>(`/projects/${project.id}/cover`, form);
      onChange({ ...project, cover_image_url: res.cover_image_url });
      toast("Cover updated.", "success");
    } catch (e: any) {
      toast(e?.message || "Couldn't change the cover.", "error");
    } finally {
      setCoverBusy(false);
      if (coverInput.current) coverInput.current.value = "";
    }
  };

  const removeCover = async () => {
    setCoverBusy(true);
    try {
      await api(`/projects/${project.id}/cover`, { method: "DELETE" });
      onChange({ ...project, cover_image_url: null });
      toast("Cover removed. Using the automatic one.", "success");
    } catch (e: any) {
      toast(e?.message || "Couldn't remove the cover.", "error");
    } finally {
      setCoverBusy(false);
    }
  };

  return (
    <li className="card overflow-hidden flex flex-col">
      {/* cover, like the Explore card */}
      <div className="relative group">
        <Link href={`/project/${project.id}`} aria-label={`Open ${project.title}`}>
          <ProjectCover project={project} className="h-44" />
        </Link>
        <div className="absolute top-3 left-3 flex gap-2 pointer-events-none">
          {project.for_sale && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-acid text-on-acid px-2 py-1 text-xs font-black">
              <Tag className="w-3 h-3" /> {formatPrice(project.price, project.currency)}
            </span>
          )}
          {isPrivate && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-ink/80 text-amber-300 px-2 py-1 text-xs font-bold">
              <Lock className="w-3 h-3" /> only you
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3 flex gap-2">
          <input ref={coverInput} type="file" hidden accept="image/*" onChange={(e) => changeCover(e.target.files?.[0])} />
          <button
            onClick={() => coverInput.current?.click()}
            disabled={coverBusy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-ink/80 backdrop-blur px-2.5 py-1.5 text-xs font-bold text-paper hover:text-acid"
            title="Upload your own cover picture"
          >
            {coverBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />} Change cover
          </button>
          {project.cover_image_url && !coverBusy && (
            <button
              onClick={removeCover}
              className="rounded-lg bg-ink/80 backdrop-blur p-1.5 text-paper hover:text-alert"
              aria-label="Remove cover"
              title="Remove cover (use the automatic one)"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className={`mono text-[10px] uppercase tracking-wider px-2 py-1 rounded-md border ${categoryTone(project.category)}`}>
            {project.category || "Other"}
          </span>
          <div className="flex items-center gap-2">
            <span className="mono text-[10px] text-fog">{timeAgo(project.created_at)}</span>
            <button
              onClick={() => setDraft(draft ? null : { title: project.title || "", description: project.description || "", category: project.category || "Other" })}
              aria-label={`Edit ${project.title}`}
              aria-expanded={!!draft}
              className="text-fog hover:text-acid p-1"
              title="Edit title, description and field"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button onClick={remove} aria-label={`Delete ${project.title}`} className="text-fog hover:text-alert p-1" title="Delete project">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
        <Link href={`/project/${project.id}`} className="group">
          <h3 className="text-lg font-bold leading-snug line-clamp-1 group-hover:text-acid transition-colors">{project.title}</h3>
        </Link>
        {project.description && <p className="text-sm text-fog line-clamp-2 mt-1">{project.description}</p>}

        {draft && (
          <form
            className="mt-3 space-y-3 p-3 rounded-xl border border-dashed border-line bg-ink/50"
            onSubmit={(e) => {
              e.preventDefault();
              patch({ title: draft.title.trim(), description: draft.description.trim(), category: draft.category }, "Project updated.");
              setDraft(null);
            }}
          >
            <div>
              <label className="label" htmlFor={`title-${project.id}`}>Title</label>
              <input id={`title-${project.id}`} required pattern=".*\S.*" title="Give it a title" maxLength={80} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="field" />
            </div>
            <div>
              <label className="label" htmlFor={`desc-${project.id}`}>Description</label>
              <textarea id={`desc-${project.id}`} rows={3} maxLength={2000} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className="field" />
            </div>
            <div>
              <label className="label" htmlFor={`field-${project.id}`}>Field</label>
              <select id={`field-${project.id}`} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className="field">
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setDraft(null)} className="btn btn-ghost">Cancel</button>
              <button className="btn btn-acid">Save</button>
            </div>
          </form>
        )}

        {/* how it's doing */}
        <dl className="mt-4 grid grid-cols-3 gap-px rounded-xl overflow-hidden border border-line bg-line text-center">
          {stats.map((s) => (
            <div key={s.label} className={`bg-panel px-2 py-2 ${s.alert ? "text-acid" : ""}`} title={s.title}>
              <dt className="flex items-center justify-center gap-1 mono text-[9px] uppercase tracking-widest text-fog">
                <s.icon className="w-3 h-3" /> {s.label}
              </dt>
              <dd className="text-lg font-black leading-tight">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-3 grid grid-cols-2 gap-2">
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
            className="field h-10 !py-0 !text-xs col-span-2"
            disabled={!hasFile}
            title={!hasFile ? "No file attached" : undefined}
          >
            {DOWNLOAD_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{hasFile ? `File: ${o.label}` : "No file attached"}</option>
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
      </div>
    </li>
  );
}
