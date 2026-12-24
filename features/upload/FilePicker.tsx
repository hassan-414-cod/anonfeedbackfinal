"use client";

import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ProjectType } from "@/types";

/** What each kind of project accepts. */
const FILES: Partial<Record<ProjectType, { accept: string; text: string }>> = {
  doc: { accept: ".pdf,.doc,.docx,.txt,.md,application/pdf", text: "PDF, DOC, TXT, MD" },
  image: { accept: "image/*", text: "JPG, PNG, GIF, WEBP" },
  video: { accept: "video/*", text: "MP4, MOV, WEBM" },
};
export const needsFile = (type: ProjectType) => type in FILES;

export default function FilePicker({ type, file, maxMb, onPick }: { type: ProjectType; file: File | null; maxMb: number; onPick: (f: File | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const kind = FILES[type];
  if (!kind) return null;

  return (
    <div>
      <span className="label">Upload file (max {maxMb}MB)</span>
      <input
        ref={input}
        type="file"
        hidden
        accept={kind.accept}
        onChange={(e) => {
          if (e.target.files?.[0]) onPick(e.target.files[0]);
          e.target.value = ""; // the same file can be picked again
        }}
      />
      {file ? (
        <div className="card flex items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <div className="font-bold truncate">{file.name}</div>
            <div className="mono text-xs text-fog">{formatBytes(file.size)}</div>
          </div>
          <button type="button" onClick={() => onPick(null)} aria-label="Remove file" className="text-fog hover:text-alert p-2">
            <X className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (e.dataTransfer.files?.[0]) onPick(e.dataTransfer.files[0]);
          }}
          className={cn(
            "w-full border-2 border-dashed rounded-xl p-8 flex flex-col items-center transition-colors",
            dragging ? "border-acid bg-acid/5" : "border-line bg-panel hover:border-fog",
          )}
        >
          <Upload className="w-8 h-8 text-fog mb-3" aria-hidden />
          <span className="text-sm font-bold">Click to upload or drag &amp; drop</span>
          <span className="text-xs text-fog mt-1">{kind.text}</span>
        </button>
      )}
    </div>
  );
}
