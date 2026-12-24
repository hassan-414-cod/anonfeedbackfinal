"use client";

import { useEffect, useState } from "react";
import { Code2, FileText, Film, Globe, Image as ImageIcon, type LucideIcon } from "lucide-react";
import { colorsFor } from "@/lib/colors";
import { hostOf } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Project, ProjectType } from "@/types";

export const TYPE_ICON: Record<ProjectType, LucideIcon> = {
  link: Globe,
  doc: FileText,
  code: Code2,
  image: ImageIcon,
  video: Film,
};

const alpha = (hsl: string, a: number) => hsl.replace(")", ` / ${a})`);

/**
 * A project's picture. In order: the cover the owner uploaded or the link's preview image
 * (`cover_image_url`), the image file itself, otherwise a generated cover for the type.
 */
export default function ProjectCover({ project, className }: { project: Partial<Project>; className?: string }) {
  const img = project.cover_image_url || (project.file_type?.startsWith("image/") ? project.file_url : "") || "";
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [img]);

  if (img && !broken) {
    return (
      <div className={cn("relative overflow-hidden bg-panel-2", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="w-full h-full object-cover" />
      </div>
    );
  }

  const Icon = (project.type && TYPE_ICON[project.type]) || FileText;
  const [a, b] = colorsFor(project.id || project.title || "x");
  const caption =
    project.type === "link"
      ? hostOf(project.link_or_file_url) || "website"
      : project.file_name || (project.type === "code" ? "code snippet" : project.type || "project");

  return (
    <div aria-hidden className={cn("relative overflow-hidden", className)} style={{ background: `linear-gradient(135deg, ${alpha(a, 0.35)}, ${alpha(b, 0.55)})` }}>
      {project.type === "code" && project.code_snippet ? (
        <pre className="absolute inset-0 m-0 p-4 mono text-[11px] leading-relaxed text-paper/80 overflow-hidden whitespace-pre">
          {project.code_snippet.split("\n").slice(0, 9).join("\n")}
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
