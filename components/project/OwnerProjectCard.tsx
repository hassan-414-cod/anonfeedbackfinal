"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Camera, Download, Eye, EyeOff, Heart, Inbox, Loader2, MessageSquare, Pencil, Tag, Trash2, X, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useConfirm } from "@/lib/confirm-context";
import { DOWNLOAD_OPTIONS } from "@/lib/constants";
import { errorMessage, timeAgo } from "@/lib/format";
import { prepareCover } from "@/lib/image";
import { useToast } from "@/lib/toast-context";
import { cn } from "@/lib/utils";
import { deleteProject, removeCover, updateProject, uploadCover, type ProjectChanges } from "@/services/projects";
import type { DownloadPermission, Project } from "@/types";
import EditProjectDialog from "./EditProjectDialog";
import { CategoryBadge, CoverBadges } from "./ProjectBadges";
import ProjectCover from "./ProjectCover";
import SaleFields from "./SaleFields";

interface Props {
  project: Project;
  onChange: (id: string, changes: Partial<Project>) => void;
  onDelete: (id: string) => void;
}

/**
 * One of my projects. Looks like the Explore card (cover, field, title, description) plus the
 * owner's part: how it's doing, who can see it, selling, downloads, cover, edit and delete.
 */
export default function OwnerProjectCard({ project, onChange, onDelete }: Props) {
  const toast = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState(false);
  const [selling, setSelling] = useState(false);

  const href = `/project/${project.id}`;
  const isPrivate = project.visibility === "private";
  const hasFile = !!(project.file_name || project.file_url);

  const save = async (changes: ProjectChanges, message: string) => {
    const before = Object.fromEntries(Object.keys(changes).map((k) => [k, project[k as keyof Project]]));
    onChange(project.id, changes); // shown at once, taken back if the server refuses
    try {
      await updateProject(project.id, changes);
      toast(message, "success");
    } catch (e) {
      onChange(project.id, before);
      toast(errorMessage(e, "Couldn't save that change."), "error");
    }
  };

  const remove = async () => {
    const yes = await confirm({
      title: "Delete this project?",
      message: `"${project.title}", its file and its feedback will be gone. This can't be undone.`,
      confirm: "Delete project",
      danger: true,
    });
    if (!yes) return;
    try {
      await deleteProject(project.id);
      onDelete(project.id);
      toast("Project deleted.", "success");
    } catch (e) {
      toast(errorMessage(e, "Couldn't delete that project."), "error");
    }
  };

  const setting = "flex items-center gap-2 justify-center min-h-10 px-2 rounded-xl border text-xs font-bold transition-colors";
  return (
    <li className="card overflow-hidden flex flex-col">
      <div className="relative">
        <Link href={href} aria-label={`Open ${project.title}`}>
          <ProjectCover project={project} className="h-44" />
        </Link>
        <CoverBadges project={project} />
        <CoverButtons project={project} onChange={onChange} />
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <div className="flex items-center justify-between gap-2 mb-3">
          <CategoryBadge category={project.category} />
          <div className="flex items-center gap-1 shrink-0">
            <span className="mono text-[10px] text-fog mr-1">{timeAgo(project.created_at)}</span>
            <button type="button" onClick={() => setEditing(true)} aria-label={`Edit ${project.title}`} title="Edit" className="text-fog hover:text-acid p-1.5">
              <Pencil className="w-4 h-4" />
            </button>
            <button type="button" onClick={remove} aria-label={`Delete ${project.title}`} title="Delete" className="text-fog hover:text-alert p-1.5">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
        <h3 className="text-lg font-bold leading-snug line-clamp-1">
          <Link href={href} className="hover:text-acid transition-colors">{project.title}</Link>
        </h3>
        <p className="text-sm text-fog line-clamp-2 mt-1 flex-grow">{project.description}</p>

        <dl className="mt-4 grid grid-cols-3 gap-px rounded-xl overflow-hidden border border-line bg-line text-center">
          <Stat icon={Eye} label="Views" value={project.views} />
          <Stat icon={Heart} label="Likes" value={project.upvotes} />
          <Stat icon={MessageSquare} label="Comments" value={project.feedback_count} />
          <Stat icon={Download} label="Downloads" value={hasFile ? project.downloads : "–"} />
          <Stat icon={Inbox} label="Requests" value={project.download_requests_count} waiting={project.download_requests_pending} />
          <Stat icon={Tag} label="Buyers" value={project.buy_requests_count} waiting={project.buy_requests_new} />
        </dl>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              save({ visibility: isPrivate ? "public" : "private" }, isPrivate ? "Project is now public." : "Project is now hidden. Only you can see it.")
            }
            className={cn(setting, isPrivate ? "border-amber-400/40 text-amber-300 bg-amber-400/10" : "border-line hover:border-fog")}
          >
            {isPrivate ? <EyeOff className="w-4 h-4 shrink-0" /> : <Eye className="w-4 h-4 shrink-0" />}
            {isPrivate ? "Hidden: make public" : "Public: hide it"}
          </button>
          <button
            type="button"
            onClick={() => (project.for_sale ? save({ for_sale: false }, "No longer for sale.") : setSelling(true))}
            className={cn(setting, project.for_sale ? "border-acid/40 text-acid bg-acid/10" : "border-line hover:border-fog")}
          >
            <Tag className="w-4 h-4 shrink-0" /> {project.for_sale ? "For sale: stop selling" : "Put up for sale"}
          </button>
          <select
            aria-label="Who can download the file"
            value={project.download_permission || "view_only"}
            onChange={(e) => save({ download_permission: e.target.value as DownloadPermission }, "Download setting updated.")}
            className="field h-10 py-0 text-xs col-span-2"
            disabled={!hasFile}
          >
            {DOWNLOAD_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{hasFile ? `File: ${o.label}` : "No file attached"}</option>
            ))}
          </select>
        </div>
      </div>

      {editing && <EditProjectDialog project={project} onSaved={(changes) => onChange(project.id, changes)} onClose={() => setEditing(false)} />}
      {selling && (
        <SellDialog
          project={project}
          onClose={() => setSelling(false)}
          onSell={(price, currency) => save({ for_sale: true, price, currency }, "Listed for sale. Offers show up under Buyers.")}
        />
      )}
    </li>
  );
}

function Stat({ icon: Icon, label, value = 0, waiting = 0 }: { icon: LucideIcon; label: string; value?: number | string; waiting?: number }) {
  return (
    <div className={cn("bg-panel px-1 py-2", waiting > 0 && "text-acid")} title={waiting ? `${waiting} waiting for your answer` : undefined}>
      <dt className="flex items-center justify-center gap-1 mono text-[9px] uppercase tracking-wider text-fog">
        <Icon className="w-3 h-3" aria-hidden /> {label}
      </dt>
      <dd className="text-lg font-black leading-tight">{value}</dd>
    </div>
  );
}

/** Upload my own cover, or go back to the automatic one. */
function CoverButtons({ project, onChange }: Pick<Props, "project" | "onChange">) {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<string | null>, message: string) => {
    setBusy(true);
    try {
      onChange(project.id, { cover_image_url: await action() });
      toast(message, "success");
    } catch (e) {
      toast(errorMessage(e, "Couldn't change the cover."), "error");
    } finally {
      setBusy(false);
    }
  };
  const upload = (file?: File) =>
    file && run(async () => (await uploadCover(project.id, await prepareCover(file))).cover_image_url, "Cover updated.");
  const reset = () =>
    run(async () => {
      await removeCover(project.id);
      return null;
    }, "Cover removed. Using the automatic one.");

  return (
    <div className="absolute top-3 right-3 flex gap-2">
      <input
        ref={input}
        type="file"
        hidden
        accept="image/*"
        onChange={(e) => {
          upload(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        className="inline-flex items-center gap-1.5 rounded-lg bg-ink/80 backdrop-blur px-2.5 py-1.5 text-xs font-bold hover:text-acid"
      >
        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />} Change cover
      </button>
      {project.cover_image_url && !busy && (
        <button type="button" onClick={reset} aria-label="Remove cover" title="Use the automatic cover" className="rounded-lg bg-ink/80 backdrop-blur p-1.5 hover:text-alert">
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

function SellDialog({ project, onSell, onClose }: { project: Project; onSell: (price: number | null, currency: string) => void; onClose: () => void }) {
  const [price, setPrice] = useState(project.price != null ? String(project.price) : "");
  const [currency, setCurrency] = useState(project.currency || "USD");
  return (
    <Modal title="Put up for sale" intro="Buyers see the price and send you offers. You agree payment and hand-over with them." onClose={onClose}>
      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          onSell(price ? Number(price) : null, currency);
          onClose();
        }}
      >
        <SaleFields price={price} currency={currency} onPrice={setPrice} onCurrency={setCurrency} />
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit">List it</Button>
        </div>
      </form>
    </Modal>
  );
}
