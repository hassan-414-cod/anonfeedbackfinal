"use client";

import { useState } from "react";
import Link from "next/link";
import { Code2, EyeOff, FileText, Film, Globe, Heart, Image as ImageIcon, Lock, MessageSquare, Tag } from "lucide-react";
import { categoryTone, colorsFor, displayName, formatPrice, handleOf, isAnonymous, roleLine, timeAgo } from "@/lib/helpers";
import Avatar from "./Avatar";

const TYPE_ICON: Record<string, typeof FileText> = {
  link: Globe,
  doc: FileText,
  code: Code2,
  image: ImageIcon,
  video: Film,
};

function hostOf(url?: string) {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, "") : "";
  } catch {
    return "";
  }
}

/**
 * A project's picture. In order: the cover the owner uploaded or the link's preview image
 * (`cover_image_url`), the image file itself, otherwise a generated cover for the type.
 */
export function ProjectCover({
  project,
  className = "",
}: {
  project: any;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const img =
    project.cover_image_url ||
    (project.file_type?.startsWith("image/") ? project.file_url : "");
  const [a, b] = colorsFor(project.id || project.title || "x");
  const Icon = TYPE_ICON[project.type] || FileText;

  if (img && !broken) {
    return (
      <div className={`relative overflow-hidden bg-panel-2 ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img}
          alt={project.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setBroken(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  // Generated cover
  const caption =
    project.type === "link"
      ? hostOf(project.link_or_file_url) || "website"
      : project.file_name || (project.type === "code" ? "code snippet" : project.type || "project");

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, ${a.replace(")", " / 0.35)")}, ${b.replace(")", " / 0.55)")})` }}
    >
      {project.type === "code" && project.code_snippet ? (
        <pre className="absolute inset-0 m-0 p-4 mono text-[11px] leading-relaxed text-paper/80 overflow-hidden whitespace-pre">
          {String(project.code_snippet).split("\n").slice(0, 9).join("\n")}
        </pre>
      ) : (
        <Icon className="absolute -right-4 -bottom-6 w-36 h-36 text-paper/15" strokeWidth={1.25} />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
      <div className="absolute left-4 right-4 bottom-3 flex items-center gap-2 text-white/90">
        <Icon className="w-4 h-4 shrink-0" />
        <span className="mono text-[10px] uppercase tracking-widest truncate">{caption}</span>
      </div>
    </div>
  );
}

export default function ProjectCard({ project }: { project: any }) {
  const owner = project.owner || { anonymous_handle: project.owner_handle };
  const ownerHandle = handleOf(owner) || project.owner_handle;
  const role = roleLine(owner) || owner.field;
  return (
    <Link
      href={`/project/${project.id}`}
      className="group card overflow-hidden flex flex-col hover:border-acid/60 hover:-translate-y-0.5 transition-all"
    >
      <div className="relative">
        <ProjectCover project={project} className="h-44" />
        <div className="absolute top-3 left-3 flex gap-2">
          {project.for_sale && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-acid text-on-acid px-2 py-1 text-xs font-black">
              <Tag className="w-3 h-3" /> {formatPrice(project.price, project.currency)}
            </span>
          )}
          {project.visibility === "private" && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-ink/80 text-amber-300 px-2 py-1 text-xs font-bold">
              <Lock className="w-3 h-3" /> only you
            </span>
          )}
        </div>
      </div>
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`mono text-[10px] uppercase tracking-wider px-2 py-1 rounded-md border ${categoryTone(project.category)}`}
          >
            {project.category || "Other"}
          </span>
          <span className="mono text-[10px] text-fog">
            {timeAgo(project.created_at)}
          </span>
        </div>
        <h3 className="text-lg font-bold leading-snug line-clamp-1 group-hover:text-acid transition-colors">
          {project.title}
        </h3>
        <p className="text-sm text-fog line-clamp-2 mt-1 flex-grow">
          {project.description}
        </p>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-line">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar handle={ownerHandle} size={26} />
            <div className="min-w-0 leading-tight">
              <div className="text-xs font-bold truncate flex items-center gap-1">
                {displayName(owner) || ownerHandle}
                {isAnonymous(owner) && <EyeOff className="w-3 h-3 text-fog shrink-0" />}
              </div>
              {role && <div className="text-[11px] text-fog truncate">{role}</div>}
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold text-fog shrink-0">
            <span className="flex items-center gap-1 text-pink-300" title="Likes">
              <Heart className="w-3.5 h-3.5" /> {project.upvotes || 0}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5" /> {project.feedback_count || 0}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
