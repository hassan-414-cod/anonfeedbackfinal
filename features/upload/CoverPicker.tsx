"use client";

import { useEffect, useRef } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import ProjectCover from "@/components/project/ProjectCover";
import { Button } from "@/components/ui/Button";
import { errorMessage } from "@/lib/format";
import { MAX_COVER_MB, prepareCover } from "@/lib/image";
import type { Project } from "@/types";

export interface Cover {
  blob: Blob;
  url: string;
}

/** The project's picture: the owner's own, the website's, or the automatic one. */
export default function CoverPicker({
  draft,
  cover,
  onCover,
  siteImage,
  useSiteImage,
  onUseSiteImage,
  onError,
}: {
  draft: Partial<Project>;
  cover: Cover | null;
  onCover: (c: Cover | null) => void;
  siteImage: string;
  useSiteImage: boolean;
  onUseSiteImage: (on: boolean) => void;
  onError: (message: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => {
    if (cover) URL.revokeObjectURL(cover.url);
  }, [cover]);

  const pick = async (file?: File) => {
    if (!file) return;
    try {
      const blob = await prepareCover(file);
      onCover({ blob, url: URL.createObjectURL(blob) });
      onError("");
    } catch (e) {
      onError(errorMessage(e, "Couldn't use that image."));
    }
  };

  const shown = cover?.url || (useSiteImage ? siteImage : "");
  const text = cover
    ? "Using your own picture."
    : shown
      ? "Using the website's preview image."
      : draft.type === "image"
        ? "Your image will be the cover."
        : "An automatic cover is made for you. You can upload your own instead.";

  return (
    <div>
      <span className="label">Cover picture</span>
      <div className="card p-4 flex flex-col sm:flex-row gap-4 sm:items-center">
        <ProjectCover project={{ ...draft, cover_image_url: shown || undefined }} className="h-32 w-full sm:w-56 rounded-xl shrink-0" />
        <div className="space-y-2 text-sm min-w-0">
          <p className="text-fog">{text}</p>
          <input
            ref={input}
            type="file"
            hidden
            accept="image/*"
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" onClick={() => input.current?.click()}>
              <ImageIcon className="w-4 h-4" /> {cover ? "Choose another" : "Upload your own cover"}
            </Button>
            {cover && (
              <Button variant="ghost" size="sm" onClick={() => onCover(null)}>
                <X className="w-4 h-4" /> Remove
              </Button>
            )}
          </div>
          {!cover && siteImage && (
            <label className="flex items-center gap-2 text-xs text-fog cursor-pointer">
              <input type="checkbox" checked={useSiteImage} onChange={(e) => onUseSiteImage(e.target.checked)} className="accent-acid" />
              Use the website&apos;s preview image
            </label>
          )}
          <p className="text-[11px] text-fog">JPG, PNG or WEBP, up to {MAX_COVER_MB}MB.</p>
        </div>
      </div>
    </div>
  );
}
