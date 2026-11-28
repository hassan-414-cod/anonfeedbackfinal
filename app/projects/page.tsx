"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { upload } from "@/lib/api";
import {
  Link as LinkIcon,
  FileText,
  Code,
  Video,
  Image as ImageIcon,
  Upload,
  Loader2,
  X,
  Eye,
  EyeOff,
  Tag,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { CATEGORIES, CURRENCIES, DOWNLOAD_OPTIONS, FREE_MAX_MB, PRO_MAX_MB, displayName } from "@/lib/helpers";
import Gate from "@/components/Gate";
import { ProjectCover } from "@/components/ProjectCard";
import { MAX_COVER_MB, fetchLinkPreview, resizeToJpeg, type LinkPreview } from "@/lib/image";


const TYPES = [
  { id: "link", label: "Website Link", icon: LinkIcon },
  { id: "doc", label: "Document", icon: FileText },
  { id: "code", label: "Code Snippet", icon: Code },
  { id: "image", label: "Image / Design", icon: ImageIcon },
  { id: "video", label: "Video Demo", icon: Video },
];

const ACCEPT: Record<string, string> = {
  doc: ".pdf,.doc,.docx,.txt,.md,application/pdf",
  image: "image/*",
  video: "video/*",
};

/* ---------------------------------------------------------------- */
function NewProject({
  initialType,
  defaultField,
  onUploaded,
}: {
  initialType: string;
  defaultField?: string;
  onUploaded: (p: { id: string; title: string; visibility: string }) => void;
}) {
  const { user, userProfile, toast } = useAuth();
  const fileInput = useRef<HTMLInputElement>(null);

  const [type, setType] = useState(TYPES.some((t) => t.id === initialType) ? initialType : "link");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(defaultField && CATEGORIES.includes(defaultField) ? defaultField : CATEGORIES[0]);
  const [url, setUrl] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [permission, setPermission] = useState("view_only");
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [forSale, setForSale] = useState(false);
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Cover: the website's preview image for links, or the owner's own picture.
  const coverInput = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<LinkPreview | null>(null);
  const [previewState, setPreviewState] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [previewError, setPreviewError] = useState("");
  const [useSiteImage, setUseSiteImage] = useState(true);
  const [cover, setCover] = useState<{ blob: Blob; url: string } | null>(null);

  useEffect(() => {
    setPreview(null);
    if (type !== "link") return setPreviewState("idle");
    let parsed: URL;
    try {
      parsed = new URL(url.trim());
      if (!/^https?:$/.test(parsed.protocol) || !parsed.hostname.includes(".")) throw new Error();
    } catch {
      return setPreviewState("idle");
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setPreviewState("loading");
      try {
        const p = await fetchLinkPreview(parsed.toString(), ctrl.signal);
        setPreview(p);
        setPreviewState("ok");
        setTitle((t) => t || p.title.slice(0, 80)); // only fills an empty title
      } catch (e: any) {
        if (e?.name === "AbortError") return;
        setPreviewError(e?.message || "Couldn't read that site.");
        setPreviewState("error");
      }
    }, 600);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [url, type]);

  useEffect(() => () => {
    if (cover) URL.revokeObjectURL(cover.url);
  }, [cover]);

  const pickCover = async (f: File | undefined | null) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setError("The cover has to be an image (JPG, PNG, WEBP).");
    if (f.size > MAX_COVER_MB * 1024 * 1024) return setError(`The cover image must be under ${MAX_COVER_MB}MB.`);
    try {
      const blob = await resizeToJpeg(f);
      setCover({ blob, url: URL.createObjectURL(blob) });
      setError("");
    } catch (e: any) {
      setError(e?.message || "Couldn't use that image.");
    }
  };

  const siteImage = type === "link" && previewState === "ok" && preview?.image ? preview.image : "";
  const coverShown = cover?.url || (useSiteImage ? siteImage : "");

  const isPro = userProfile?.subscription_status === "active";
  const maxMb = isPro ? PRO_MAX_MB : FREE_MAX_MB;
  const needsFile = type === "doc" || type === "image" || type === "video";

  const pickFile = (f: File | undefined | null) => {
    if (!f) return;
    if (f.size > maxMb * 1024 * 1024) {
      setError(`That file is over your ${maxMb}MB limit.${isPro ? "" : " Upgrade to Pro for 500MB."}`);
      return;
    }
    setError("");
    setFile(f);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !userProfile) return;
    setError("");

    if (needsFile && !file) {
      setError("Choose a file to upload.");
      return;
    }

    setSubmitting(true);
    try {
      // The Free-plan project limit, file size and file type are re-checked on the server.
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
      if (needsFile && file) form.set("file", file);
      if (cover) form.set("cover", cover.blob, "cover.jpg");
      else if (useSiteImage && siteImage) form.set("cover_url", siteImage);

      const created = await upload<{ id: string }>("/projects", form, needsFile ? setProgress : undefined);
      toast(visibility === "private" ? "Saved. Only you can see it." : "Project published.", "success");
      onUploaded({ id: created.id, title: title.trim(), visibility });
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Upload failed. Try again.");
      setSubmitting(false);
      setProgress(null);
    }
  };

  return (
    <div className="fade-up max-w-3xl">
      <h1 className="text-3xl font-black tracking-tight mb-1">Share a project</h1>
      <p className="text-fog mb-4">Any field: a finance model, a logistics plan, a design, an idea, code. Real people will tell you what they think.</p>
      <p className="chip mb-8 !normal-case">
        Posting as <span className="font-bold text-paper">{displayName(userProfile)}</span>
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-3 mb-8">
        {TYPES.map((pt) => {
          const Icon = pt.icon;
          const on = type === pt.id;
          return (
            <button
              key={pt.id}
              type="button"
              onClick={() => {
                setType(pt.id);
                setFile(null);
                setError("");
              }}
              aria-pressed={on}
              className={`flex flex-col items-center gap-2 p-3 sm:p-4 rounded-xl border transition-all ${
                on
                  ? "border-acid bg-acid/10 text-acid"
                  : "border-line bg-panel text-fog hover:border-fog hover:text-paper"
              }`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-xs font-bold text-center">{pt.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div role="alert" className="bg-alert/10 border border-alert/40 text-alert p-3 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <label className="label" htmlFor="p-title">Project title</label>
            <input
              id="p-title"
              required
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="field"
              placeholder="E.g. Cash-flow model for a bakery"
            />
          </div>
          <div>
            <label className="label" htmlFor="p-cat">Field</label>
            <select id="p-cat" value={category} onChange={(e) => setCategory(e.target.value)} className="field">
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {type === "link" && (
          <div>
            <label className="label" htmlFor="p-url">Website URL</label>
            <div className="relative">
              <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-fog" />
              <input
                id="p-url"
                required
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="field !pl-11"
                placeholder="https://…"
              />
            </div>
            {previewState === "loading" && (
              <p className="mono text-xs text-fog mt-2 flex items-center gap-2">
                <Loader2 className="w-3 h-3 animate-spin" /> reading the website&apos;s preview…
              </p>
            )}
            {previewState === "error" && (
              <p className="text-xs text-fog mt-2">No preview from that site ({previewError}). You can upload your own cover below.</p>
            )}
            {previewState === "ok" && preview && (
              <div className="mt-3 card overflow-hidden flex">
                {preview.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview.image} alt="" referrerPolicy="no-referrer" className="w-32 sm:w-40 object-cover shrink-0 bg-panel-2" />
                ) : null}
                <div className="p-3 min-w-0">
                  <div className="mono text-[10px] uppercase tracking-widest text-fog truncate">{preview.site_name}</div>
                  <div className="font-bold text-sm truncate">{preview.title || preview.url}</div>
                  {preview.description && <div className="text-xs text-fog line-clamp-2 mt-0.5">{preview.description}</div>}
                </div>
              </div>
            )}
          </div>
        )}

        {type === "code" && (
          <div>
            <label className="label" htmlFor="p-code">Code snippet</label>
            <textarea
              id="p-code"
              required
              rows={8}
              maxLength={20000}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="field mono text-sm"
              placeholder="Paste your code here…"
            />
          </div>
        )}

        {needsFile && (
          <div>
            <span className="label">Upload file (max {maxMb}MB)</span>
            <input
              ref={fileInput}
              type="file"
              hidden
              accept={ACCEPT[type]}
              onChange={(e) => pickFile(e.target.files?.[0])}
            />
            {file ? (
              <div className="card flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <div className="font-bold truncate">{file.name}</div>
                  <div className="mono text-xs text-fog">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                </div>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  aria-label="Remove file"
                  className="text-fog hover:text-alert p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  pickFile(e.dataTransfer.files?.[0]);
                }}
                className={`w-full border-2 border-dashed rounded-xl p-8 flex flex-col items-center transition-colors ${
                  dragging ? "border-acid bg-acid/5" : "border-line bg-panel hover:border-fog"
                }`}
              >
                <Upload className="w-8 h-8 text-fog mb-3" />
                <span className="text-sm font-bold">Click to upload or drag &amp; drop</span>
                <span className="text-xs text-fog mt-1">
                  {type === "doc" ? "PDF, DOC, TXT, MD" : type === "image" ? "JPG, PNG, GIF, WEBP" : "MP4, MOV, WEBM"}
                </span>
              </button>
            )}
          </div>
        )}

        {needsFile && (
          <div>
            <label className="label" htmlFor="p-perm">Who can download the file?</label>
            <select id="p-perm" value={permission} onChange={(e) => setPermission(e.target.value)} className="field">
              {DOWNLOAD_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <p className="text-xs text-fog mt-1.5">{DOWNLOAD_OPTIONS.find((o) => o.value === permission)?.help}</p>
          </div>
        )}

        <div>
          <label className="label" htmlFor="p-desc">What do you want feedback on?</label>
          <textarea
            id="p-desc"
            required
            rows={4}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="field"
            placeholder="What it is, and what you'd like people to look at. E.g. are my cost assumptions realistic?"
          />
        </div>

        {/* cover */}
        <div>
          <span className="label">Cover picture</span>
          <div className="card p-4 flex flex-col sm:flex-row gap-4 sm:items-center">
            <ProjectCover
              project={{
                id: "draft",
                title: title || "Your project",
                type,
                link_or_file_url: url,
                code_snippet: code,
                file_name: file?.name,
                cover_image_url: coverShown || undefined,
              }}
              className="h-32 w-full sm:w-56 rounded-xl shrink-0"
            />
            <div className="space-y-2 text-sm min-w-0">
              <p className="text-fog">
                {cover
                  ? "Using your own picture."
                  : coverShown
                    ? "Using the website's preview image."
                    : type === "image"
                      ? "Your image will be the cover."
                      : "An automatic cover is made for you. You can upload your own instead."}
              </p>
              <input ref={coverInput} type="file" hidden accept="image/*" onChange={(e) => pickCover(e.target.files?.[0])} />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => coverInput.current?.click()} className="btn btn-ghost h-9 !px-3 !text-xs">
                  <ImageIcon className="w-4 h-4" /> {cover ? "Choose another" : "Upload your own cover"}
                </button>
                {cover && (
                  <button type="button" onClick={() => setCover(null)} className="btn btn-ghost h-9 !px-3 !text-xs">
                    <X className="w-4 h-4" /> Remove
                  </button>
                )}
              </div>
              {!cover && siteImage && (
                <label className="flex items-center gap-2 text-xs text-fog cursor-pointer">
                  <input type="checkbox" checked={useSiteImage} onChange={(e) => setUseSiteImage(e.target.checked)} className="accent-[var(--color-acid)]" />
                  Use the website&apos;s preview image
                </label>
              )}
              <p className="text-[11px] text-fog">JPG, PNG or WEBP, up to {MAX_COVER_MB}MB.</p>
            </div>
          </div>
        </div>

        <div>
          <span className="label">Who can see it?</span>
          <div className="grid sm:grid-cols-2 gap-3">
            {([
              { v: "public", icon: Eye, t: "Everyone", d: "Shows in Explore and on your profile." },
              { v: "private", icon: EyeOff, t: "Only me", d: "Hidden. Make it public whenever you're ready." },
            ] as const).map((o) => (
              <button
                key={o.v}
                type="button"
                onClick={() => setVisibility(o.v)}
                aria-pressed={visibility === o.v}
                className={`text-left p-4 rounded-xl border transition-all ${visibility === o.v ? "border-acid bg-acid/10" : "border-line bg-panel hover:border-fog"}`}
              >
                <o.icon className={`w-5 h-5 mb-2 ${visibility === o.v ? "text-acid" : "text-fog"}`} />
                <div className="font-bold">{o.t}</div>
                <div className="text-xs text-fog mt-1">{o.d}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="card p-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" checked={forSale} onChange={(e) => setForSale(e.target.checked)} className="mt-1 h-4 w-4 accent-[#c6ff3d]" />
            <span>
              <span className="font-bold flex items-center gap-2"><Tag className="w-4 h-4 text-acid" /> I want to sell this project</span>
              <span className="block text-xs text-fog mt-1">Buyers see a price tag and can message you to agree the details.</span>
            </span>
          </label>
          {forSale && (
            <div className="mt-4 flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[10rem]">
                <label className="label" htmlFor="p-price">Asking price</label>
                <input id="p-price" type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} className="field" placeholder="Leave blank for 'price on request'" />
              </div>
              <select aria-label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)} className="field !w-28">
                {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          )}
        </div>

        {progress !== null && (
          <div>
            <div className="h-2 rounded-full bg-panel-2 overflow-hidden">
              <div className="h-full bg-acid transition-all" style={{ width: `${progress}%` }} />
            </div>
            <div className="mono text-xs text-fog mt-1">uploading {progress}%</div>
          </div>
        )}

        <button disabled={submitting} className="btn btn-acid h-12 px-8 w-full sm:w-auto">
          {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : visibility === "private" ? "Save privately" : "Publish project"}
        </button>
      </form>
    </div>
  );
}


/* ---------------------------------------------------------------- */
/** /projects is the upload page. */
function ProjectsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, userProfile, loading } = useAuth();
  const tab = searchParams.get("tab");
  const [uploaded, setUploaded] = useState<{ id: string; title: string; visibility: string } | null>(null);
  const [round, setRound] = useState(0); // remounts the form for "Upload another"

  useEffect(() => {
    if (tab && tab !== "new") router.replace("/projects?tab=new");
  }, [tab, router]);

  if (!user) return <Gate message={loading ? "" : "Log in or create an account to upload a project."} />;
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex justify-center">
      <div className="w-full max-w-3xl">
        {uploaded ? (
          <div className="card p-8 sm:p-10 text-center fade-up">
            <CheckCircle2 className="w-12 h-12 text-acid mx-auto mb-4" />
            <h1 className="text-2xl sm:text-3xl font-black mb-2">Project uploaded</h1>
            <p className="text-fog mb-1">&quot;{uploaded.title}&quot;</p>
            <p className="text-sm text-fog mb-8">
              {uploaded.visibility === "private" ? "Saved privately: only you can see it." : "It's public."} Posted as{" "}
              <span className="font-bold text-paper">{displayName(userProfile)}</span>.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link href={`/project/${uploaded.id}`} className="btn btn-acid">View project</Link>
              <Link href="/dashboard" className="btn btn-ghost">Go to dashboard</Link>
              <button
                onClick={() => {
                  setUploaded(null);
                  setRound((r) => r + 1);
                }}
                className="btn btn-ghost"
              >
                Upload another
              </button>
            </div>
          </div>
        ) : (
          <NewProject
            key={`${searchParams.get("type") || "link"}-${round}`}
            initialType={searchParams.get("type") || "link"}
            defaultField={userProfile?.field}
            onUploaded={setUploaded}
          />
        )}
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-fog mono text-sm">
          loading<span className="blink">_</span>
        </div>
      }
    >
      <ProjectsContent />
    </Suspense>
  );
}
