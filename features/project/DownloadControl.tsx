"use client";

import { useState } from "react";
import { Clock, Download, Lock, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Fields";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/lib/auth-context";
import { errorMessage } from "@/lib/format";
import { downloadFile } from "@/services/projects";
import { requestDownload } from "@/services/requests";
import type { Project } from "@/types";
import { canDownload } from "./FilePreview";

/**
 * The download button on a project's file. Depends on the owner's setting:
 *  - download_allowed: Download
 *  - on_request: Request download → Request sent → Download (after the owner approves)
 *  - view_only / off: nothing to download
 */
export default function DownloadControl({ project, onChange }: { project: Project; onChange: (changes: Partial<Project>) => void }) {
  const { user, openAuth, toast } = useAuth();
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const download = async () => {
    if (!user) return openAuth("login");
    setBusy(true);
    try {
      const file = await downloadFile(project.id);
      onChange({ downloads: file.downloads });
      if (file.url === "#") return toast("This is a sample project, so there is no real file to download.", "info");
      const a = document.createElement("a");
      a.href = file.url;
      a.download = file.file_name || "";
      a.target = "_blank";
      a.rel = "noreferrer";
      a.click();
    } catch (e) {
      toast(errorMessage(e, "Couldn't download the file."), "error");
    } finally {
      setBusy(false);
    }
  };

  const request = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await requestDownload(project.id, message.trim());
      onChange({ my_download_request: "pending" });
      setAsking(false);
      toast("Request sent. You'll be able to download once the owner approves.", "success");
    } catch (err) {
      toast(errorMessage(err, "Couldn't send the request."), "error");
    } finally {
      setBusy(false);
    }
  };

  if (canDownload(project)) {
    return (
      <Button onClick={download} loading={busy}>
        {!busy && <Download className="w-4 h-4" />} Download
      </Button>
    );
  }
  if (project.download_permission !== "on_request") {
    return (
      <span className="chip bg-ink/70" title="The owner doesn't allow downloads">
        <Lock className="w-3 h-3" aria-hidden /> view only
      </span>
    );
  }
  if (project.my_download_request === "pending") {
    return (
      <span className="chip bg-ink/70 text-amber-300 border-amber-400/40">
        <Clock className="w-3 h-3" aria-hidden /> request sent
      </span>
    );
  }
  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      {project.my_download_request === "declined" && <span className="chip bg-ink/70 text-alert border-alert/40">last request declined</span>}
      <Button onClick={() => (user ? setAsking(true) : openAuth("login"))}>
        <Send className="w-4 h-4" /> Request download
      </Button>
      {asking && (
        <Modal title="Request this file" intro="The owner approves each download. You'll see their answer in your dashboard." onClose={() => setAsking(false)}>
          <form onSubmit={request}>
            <Field label="Message to the owner" note="(optional)" className="mb-6">
              {(id) => (
                <textarea id={id} data-autofocus rows={3} maxLength={500} value={message} onChange={(e) => setMessage(e.target.value)} className="field" placeholder="Why you'd like the file" />
              )}
            </Field>
            <div className="flex gap-3 justify-end">
              <Button variant="ghost" onClick={() => setAsking(false)}>Cancel</Button>
              <Button type="submit" loading={busy}>Send request</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
