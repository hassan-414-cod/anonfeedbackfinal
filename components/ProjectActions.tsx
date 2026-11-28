"use client";

import { useState } from "react";
import { Check, Clock, Download, Loader2, Lock, Send, Tag, X } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { formatPrice } from "@/lib/helpers";

/**
 * The download button on a project's file. Depends on the owner's setting:
 *  - download_allowed: Download
 *  - on_request: Request download → Request sent → Download (after the owner approves)
 *  - view_only / off: nothing to download
 */
export function DownloadControl({ project, isOwner, onChange }: { project: any; isOwner: boolean; onChange: (p: any) => void }) {
  const { user, openAuth, toast } = useAuth();
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const perm = project.download_permission;
  const status: string | null = project.my_download_request;
  const allowed = isOwner || perm === "download_allowed" || (perm === "on_request" && status === "approved");

  const download = async () => {
    if (!user) return openAuth("login");
    setBusy(true);
    try {
      // Counts the download and returns the file link (the server checks permission again).
      const res = await api<{ url: string; file_name: string; downloads: number }>(`/projects/${project.id}/download`, { method: "POST" });
      if (!isOwner) onChange({ ...project, downloads: res.downloads });
      const a = document.createElement("a");
      a.href = res.url;
      a.download = res.file_name || "";
      a.target = "_blank";
      a.rel = "noreferrer";
      a.click();
    } catch (e: any) {
      toast(e?.message || "Couldn't download the file.", "error");
    } finally {
      setBusy(false);
    }
  };

  const request = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api(`/projects/${project.id}/download-requests`, { json: { message: message.trim() } });
      onChange({ ...project, my_download_request: "pending" });
      setAsking(false);
      toast("Request sent. You'll be able to download once the owner approves.", "success");
    } catch (err: any) {
      toast(err?.message || "Couldn't send the request.", "error");
    } finally {
      setBusy(false);
    }
  };

  if (allowed) {
    return (
      <button onClick={download} disabled={busy} className="btn btn-acid">
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Download
      </button>
    );
  }
  if (perm !== "on_request") {
    return (
      <span className="chip bg-ink/70" title="The owner doesn't allow downloads">
        <Lock className="w-3 h-3" /> view only
      </span>
    );
  }
  if (status === "pending") {
    return (
      <span className="chip bg-ink/70 text-amber-300 border-amber-400/40">
        <Clock className="w-3 h-3" /> request sent
      </span>
    );
  }

  return (
    <div className="flex flex-col items-end gap-2">
      {status === "declined" && <span className="chip bg-ink/70 text-alert border-alert/40">last request declined</span>}
      {!asking ? (
        <button onClick={() => (user ? setAsking(true) : openAuth("login"))} className="btn btn-acid">
          <Send className="w-4 h-4" /> Request download
        </button>
      ) : (
        <form onSubmit={request} className="card p-3 w-72 max-w-[calc(100vw-4rem)] space-y-2 text-left">
          <label className="label" htmlFor="dl-msg">Message to the owner <span className="normal-case">(optional)</span></label>
          <textarea
            id="dl-msg"
            rows={3}
            maxLength={500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="field text-sm"
            placeholder="Why you'd like the file"
          />
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setAsking(false)} className="btn btn-ghost h-9 !px-3 !text-xs">Cancel</button>
            <button disabled={busy} className="btn btn-acid h-9 !px-3 !text-xs">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send request"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/** "I want to buy this" for projects listed for sale. The owner sees offers under Dashboard → Buyers. */
export function BuyRequestForm({ project, onChange }: { project: any; onChange: (p: any) => void }) {
  const { user, openAuth, toast } = useAuth();
  const [open, setOpen] = useState(false);
  const [offer, setOffer] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const status: string | null = project.my_buy_request;

  if (status === "new") {
    return (
      <span className="chip text-amber-300 border-amber-400/40">
        <Clock className="w-3 h-3" /> offer sent, waiting for the seller
      </span>
    );
  }
  if (status === "accepted") {
    return (
      <span className="chip text-acid border-acid/40">
        <Check className="w-3 h-3" /> the seller accepted your offer
      </span>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return toast("Tell the seller a little about what you need.", "error");
    setBusy(true);
    try {
      await api(`/projects/${project.id}/buy-requests`, {
        json: { offer: offer ? Number(offer) : undefined, message: message.trim() },
      });
      onChange({ ...project, my_buy_request: "new" });
      setOpen(false);
      toast("Offer sent to the seller.", "success");
    } catch (err: any) {
      toast(err?.message || "Couldn't send your offer.", "error");
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <div className="flex flex-col items-start gap-2">
        {status === "declined" && <span className="chip text-alert border-alert/40"><X className="w-3 h-3" /> your last offer was declined</span>}
        <button onClick={() => (user ? setOpen(true) : openAuth("login"))} className="btn btn-acid">
          <Tag className="w-4 h-4" /> I want to buy this
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="label" htmlFor="buy-offer">
          Your offer <span className="normal-case">(optional, asking {formatPrice(project.price, project.currency)})</span>
        </label>
        <div className="flex gap-2 items-center">
          <input id="buy-offer" type="number" min={0} value={offer} onChange={(e) => setOffer(e.target.value)} className="field" placeholder="Leave blank to accept the asking price" />
          <span className="mono text-sm text-fog">{project.currency || "USD"}</span>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="buy-msg">Message to the seller *</label>
        <textarea id="buy-msg" rows={3} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} className="field" placeholder="What you need it for, questions, how you'd like to pay" />
      </div>
      <p className="text-xs text-fog">Never share passwords or card numbers here.</p>
      <div className="flex gap-2">
        <button disabled={busy} className="btn btn-acid">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send offer"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Cancel</button>
      </div>
    </form>
  );
}
