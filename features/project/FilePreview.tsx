import type { ReactNode } from "react";
import { EyeOff, FileText } from "lucide-react";
import { formatBytes } from "@/lib/format";
import type { Project } from "@/types";

/** "off" hides the file from everyone but its owner. */
export const isFileHidden = (p: Project) => p.download_permission === "off" && !p.is_owner;

export const canDownload = (p: Project) =>
  !!p.is_owner ||
  p.download_permission === "download_allowed" ||
  (p.download_permission === "on_request" && p.my_download_request === "approved");

/** Sample projects have a file name but no real file ("#"). */
const hasRealFile = (p: Project) => !!p.file_url && p.file_url !== "#";

/** The project's file, shown on the page. `action` is the download button. */
export default function FilePreview({ project, action }: { project: Project; action: ReactNode }) {
  if (isFileHidden(project)) {
    return (
      <div className="bg-panel-2 p-12 text-center flex flex-col items-center">
        <EyeOff className="h-10 w-10 mb-3 text-fog" aria-hidden />
        <p className="font-bold">The owner hid the file.</p>
        <p className="text-sm text-fog mt-1">Judge it from the description.</p>
      </div>
    );
  }

  const type = (hasRealFile(project) && project.file_type) || "";
  const locked = !canDownload(project);
  let preview: ReactNode;
  if (type.startsWith("image/")) {
    preview = (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={project.file_url}
        alt={project.title}
        className="max-h-[28rem] w-auto max-w-full mx-auto object-contain"
        onContextMenu={locked ? (e) => e.preventDefault() : undefined}
        draggable={!locked}
      />
    );
  } else if (type === "application/pdf") {
    preview = <iframe src={`${project.file_url}${locked ? "#toolbar=0" : ""}`} className="w-full h-[28rem]" title={`${project.title} (PDF)`} />;
  } else if (type.startsWith("video/")) {
    preview = <video src={project.file_url} controls className="w-full max-h-[28rem] bg-black" controlsList={locked ? "nodownload" : undefined} />;
  } else if (type.startsWith("audio/")) {
    preview = <audio src={project.file_url} controls className="w-full my-12 px-8" />;
  } else {
    preview = (
      <div className="text-center pt-14 pb-6 px-4">
        <FileText className="w-10 h-10 text-fog mx-auto mb-3" aria-hidden />
        <p className="text-lg font-bold mono break-all">{project.file_name || "File attached"}</p>
        {!!project.file_size && <p className="text-sm text-fog mt-1">{formatBytes(project.file_size)}</p>}
      </div>
    );
  }

  return (
    <div className="bg-panel-2 min-h-[220px]">
      {preview}
      <div className="p-4 flex justify-center sm:justify-end">{action}</div>
    </div>
  );
}
