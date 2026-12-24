"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, Link as LinkIcon, Loader2, Tag } from "lucide-react";
import { TYPE_ICON } from "@/components/project/ProjectCover";
import SaleFields from "@/components/project/SaleFields";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { ChoiceCard, Field } from "@/components/ui/Fields";
import { useAuth } from "@/lib/auth-context";
import { CATEGORIES, DESCRIPTION_MAX, DOWNLOAD_OPTIONS, FREE_MAX_MB, PRO_MAX_MB, PROJECT_TYPES, TITLE_MAX } from "@/lib/constants";
import { errorMessage } from "@/lib/format";
import { displayName } from "@/lib/person";
import { cn } from "@/lib/utils";
import { createProject } from "@/services/projects";
import type { DownloadPermission, ProjectType, Visibility } from "@/types";
import CoverPicker, { type Cover } from "./CoverPicker";
import FilePicker, { needsFile } from "./FilePicker";
import { useLinkPreview } from "./use-link-preview";

export interface Uploaded {
  id: string;
  title: string;
  visibility: Visibility;
}

export default function UploadForm({ initialType, defaultField, onUploaded }: { initialType: ProjectType; defaultField?: string | null; onUploaded: (p: Uploaded) => void }) {
  const { userProfile, toast } = useAuth();
  const [type, setType] = useState(initialType);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(defaultField && CATEGORIES.includes(defaultField) ? defaultField : CATEGORIES[0]);
  const [url, setUrl] = useState("");
  const [code, setCode] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [permission, setPermission] = useState<DownloadPermission>("view_only");
  const [visibility, setVisibility] = useState<Visibility>("public");
  const [forSale, setForSale] = useState(false);
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [cover, setCover] = useState<Cover | null>(null);
  const [useSiteImage, setUseSiteImage] = useState(true);
  const [progress, setProgress] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const link = useLinkPreview(url, type === "link");
  const site = link.status === "ok" ? link.preview : null;
  useEffect(() => {
    if (site?.title) setTitle((t) => t || site.title.slice(0, TITLE_MAX)); // only fills an empty title
  }, [site]);

  const isPro = userProfile?.subscription_status === "active";
  const maxMb = isPro ? PRO_MAX_MB : FREE_MAX_MB;
  const withFile = needsFile(type);

  const pickFile = (f: File | null) => {
    if (f && f.size > maxMb * 1024 * 1024) {
      return setError(`That file is over your ${maxMb}MB limit.${isPro ? "" : ` Pro allows ${PRO_MAX_MB}MB.`}`);
    }
    setError("");
    setFile(f);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (withFile && !file) return setError("Choose a file to upload.");

    // The plan's project limit, file size and file type are checked again on the server.
    const form = new FormData();
    form.set("title", title.trim());
    form.set("category", category);
    form.set("description", description.trim());
    form.set("type", type);
    form.set("permission", permission);
    form.set("visibility", visibility);
    form.set("for_sale", String(forSale));
    if (forSale) {
      if (price) form.set("price", price);
      form.set("currency", currency);
    }
    if (type === "link") form.set("url", url.trim());
    if (type === "code") form.set("code", code);
    if (withFile && file) form.set("file", file);
    if (cover) form.set("cover", cover.blob, "cover.jpg");
    else if (useSiteImage && site?.image) form.set("cover_url", site.image);

    setSubmitting(true);
    try {
      const { id } = await createProject(form, withFile ? setProgress : undefined);
      toast(visibility === "private" ? "Saved. Only you can see it." : "Project published.", "success");
      onUploaded({ id, title: title.trim(), visibility });
    } catch (err) {
      setError(errorMessage(err, "Upload failed. Try again."));
      setSubmitting(false);
      setProgress(null);
    }
  };

  return (
    <div className="fade-up">
      <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-1">Share a project</h1>
      <p className="text-fog mb-4">Any field: a finance model, a logistics plan, a design, an idea, code. Real people will tell you what they think.</p>
      <p className="chip mb-8 normal-case">
        Posting as <span className="font-bold text-paper">{displayName(userProfile)}</span>
      </p>

      <form onSubmit={submit} className="space-y-6">
        <div role="group" aria-label="Kind of project" className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-3">
          {PROJECT_TYPES.map(({ id, label }) => {
            const Icon = TYPE_ICON[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setType(id);
                  setFile(null);
                  setError("");
                }}
                aria-pressed={type === id}
                className={cn(
                  "flex flex-col items-center gap-2 p-3 sm:p-4 rounded-xl border transition-colors",
                  type === id ? "border-acid bg-acid/10 text-acid" : "border-line bg-panel text-fog hover:border-fog hover:text-paper",
                )}
              >
                <Icon className="w-6 h-6" aria-hidden />
                <span className="text-xs font-bold text-center">{label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <Field label="Project title">
            {(id) => (
              <input id={id} required maxLength={TITLE_MAX} value={title} onChange={(e) => setTitle(e.target.value)} className="field" placeholder="E.g. Cash-flow model for a bakery" />
            )}
          </Field>
          <Field label="Field">
            {(id) => (
              <select id={id} value={category} onChange={(e) => setCategory(e.target.value)} className="field">
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            )}
          </Field>
        </div>

        {type === "link" && (
          <div>
            <Field label="Website URL">
              {(id) => (
                <div className="relative">
                  <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-fog" aria-hidden />
                  <input id={id} required type="url" value={url} onChange={(e) => setUrl(e.target.value)} className="field pl-12" placeholder="https://…" />
                </div>
              )}
            </Field>
            <div aria-live="polite">
              {link.status === "loading" && (
                <p className="mono text-xs text-fog mt-2 flex items-center gap-2">
                  <Loader2 className="w-3 h-3 animate-spin" aria-hidden /> reading the website&apos;s preview…
                </p>
              )}
              {link.status === "error" && (
                <p className="text-xs text-fog mt-2">No preview from that site ({link.message}). You can upload your own cover below.</p>
              )}
            </div>
            {site && (
              <div className="mt-3 card overflow-hidden flex">
                {site.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={site.image} alt="" referrerPolicy="no-referrer" className="w-32 sm:w-40 object-cover shrink-0 bg-panel-2" />
                )}
                <div className="p-3 min-w-0">
                  <div className="mono text-[10px] uppercase tracking-widest text-fog truncate">{site.site_name}</div>
                  <div className="font-bold text-sm truncate">{site.title || site.url}</div>
                  {site.description && <div className="text-xs text-fog line-clamp-2 mt-0.5">{site.description}</div>}
                </div>
              </div>
            )}
          </div>
        )}

        {type === "code" && (
          <Field label="Code snippet">
            {(id) => (
              <textarea id={id} required rows={8} maxLength={20000} value={code} onChange={(e) => setCode(e.target.value)} className="field mono text-sm" placeholder="Paste your code here…" />
            )}
          </Field>
        )}

        {withFile && (
          <>
            <FilePicker type={type} file={file} maxMb={maxMb} onPick={pickFile} />
            <Field label="Who can download the file?" help={DOWNLOAD_OPTIONS.find((o) => o.value === permission)?.help}>
              {(id) => (
                <select id={id} value={permission} onChange={(e) => setPermission(e.target.value as DownloadPermission)} className="field">
                  {DOWNLOAD_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              )}
            </Field>
          </>
        )}

        <Field label="What do you want feedback on?">
          {(id) => (
            <textarea
              id={id}
              required
              rows={4}
              maxLength={DESCRIPTION_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="field"
              placeholder="What it is, and what you'd like people to look at. E.g. are my cost assumptions realistic?"
            />
          )}
        </Field>

        <CoverPicker
          draft={{ id: "draft", title: title || "Your project", type, link_or_file_url: url, code_snippet: code, file_name: file?.name }}
          cover={cover}
          onCover={setCover}
          siteImage={site?.image || ""}
          useSiteImage={useSiteImage}
          onUseSiteImage={setUseSiteImage}
          onError={setError}
        />

        <div role="group" aria-label="Who can see it?">
          <span className="label">Who can see it?</span>
          <div className="grid sm:grid-cols-2 gap-3">
            <ChoiceCard icon={Eye} title="Everyone" text="Shows in Explore and on your profile." selected={visibility === "public"} onSelect={() => setVisibility("public")} />
            <ChoiceCard icon={EyeOff} title="Only me" text="Hidden. Make it public whenever you're ready." selected={visibility === "private"} onSelect={() => setVisibility("private")} />
          </div>
        </div>

        <div className="card p-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" checked={forSale} onChange={(e) => setForSale(e.target.checked)} className="mt-1 h-4 w-4 accent-acid" />
            <span>
              <span className="font-bold flex items-center gap-2"><Tag className="w-4 h-4 text-acid" aria-hidden /> I want to sell this project</span>
              <span className="block text-xs text-fog mt-1">Buyers see a price tag and send you offers.</span>
            </span>
          </label>
          {forSale && (
            <div className="mt-4">
              <SaleFields price={price} currency={currency} onPrice={setPrice} onCurrency={setCurrency} />
            </div>
          )}
        </div>

        {progress !== null && (
          <div role="progressbar" aria-label="Upload" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-2 rounded-full bg-panel-2 overflow-hidden">
              <div className="h-full bg-acid transition-all" style={{ width: `${progress}%` }} />
            </div>
            <div className="mono text-xs text-fog mt-1">uploading {progress}%</div>
          </div>
        )}

        <Alert>{error}</Alert>
        <Button type="submit" size="lg" loading={submitting} className="w-full sm:w-auto px-8">
          {visibility === "private" ? "Save privately" : "Publish project"}
        </Button>
      </form>
    </div>
  );
}
