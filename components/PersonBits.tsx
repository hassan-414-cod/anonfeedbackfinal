"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Clock, EyeOff, Loader2, MessageCircle, UserPlus, X } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { displayName, handleOf, isAnonymous, profileHref, roleLine, type PersonLike } from "@/lib/helpers";
import { MODULES } from "@/lib/features";
import Avatar from "./Avatar";

export type ConnectionStatus = "none" | "pending_sent" | "pending_received" | "connected" | "self";

/** Avatar + name + role line, linking to the person's profile. */
export function PersonLink({
  person,
  size = 32,
  showRole = true,
  className = "",
}: {
  person?: (PersonLike & { handle?: string }) | null;
  size?: number;
  showRole?: boolean;
  className?: string;
}) {
  const handle = handleOf(person);
  if (!handle) return null;
  const role = roleLine(person);
  const body = (
    <>
      <Avatar handle={handle} size={size} />
      <div className="min-w-0 leading-tight">
        <div className="text-sm font-bold truncate group-hover:text-acid flex items-center gap-1.5">
          {displayName(person)}
          {isAnonymous(person) && <EyeOff className="w-3 h-3 text-fog shrink-0" aria-label="Anonymous" />}
        </div>
        {showRole && (role || person?.field) && (
          <div className="text-xs text-fog truncate">{role || person?.field}</div>
        )}
      </div>
    </>
  );
  // Public profiles are switched off for now (lib/features.ts): show the name without a link.
  if (!MODULES.profiles) return <div className={`flex items-center gap-2.5 min-w-0 ${className}`}>{body}</div>;
  return (
    <Link href={profileHref(handle)} className={`flex items-center gap-2.5 min-w-0 group ${className}`}>
      {body}
    </Link>
  );
}

/** Connect / Requested / Accept / Connected button. Keeps its own status after a click. */
export function ConnectButton({
  handle,
  status: initial,
  onChange,
  compact = false,
}: {
  handle: string;
  status: ConnectionStatus;
  onChange?: (s: ConnectionStatus) => void;
  compact?: boolean;
}) {
  const { user, openAuth, toast } = useAuth();
  const [status, setStatus] = useState<ConnectionStatus>(initial);
  const [busy, setBusy] = useState(false);
  if (status === "self" || !MODULES.network) return null; // Network is off for now (lib/features.ts)

  const set = (s: ConnectionStatus) => {
    setStatus(s);
    onChange?.(s);
  };

  const act = async (kind: "request" | "accept" | "remove") => {
    if (!user) return openAuth("signup");
    setBusy(true);
    try {
      const path = `/connections/${encodeURIComponent(handle)}${kind === "accept" ? "/accept" : ""}`;
      await api(path, { method: kind === "remove" ? "DELETE" : "POST", json: kind === "remove" ? undefined : {} });
      if (kind === "request") {
        set("pending_sent");
        toast("Connection request sent.", "success");
      } else if (kind === "accept") {
        set("connected");
        toast("You're connected.", "success");
      } else set("none");
    } catch (e: any) {
      toast(e?.message || "Couldn't update the connection.", "error");
    } finally {
      setBusy(false);
    }
  };

  const size = compact ? "h-9 !px-3 !text-xs" : "";
  if (busy) {
    return (
      <button disabled className={`btn btn-ghost ${size}`}>
        <Loader2 className="w-4 h-4 animate-spin" />
      </button>
    );
  }
  if (status === "connected") {
    return (
      <button
        onClick={() => window.confirm("Remove this connection?") && act("remove")}
        className={`btn btn-ghost ${size}`}
        title="Remove connection"
      >
        <Check className="w-4 h-4 text-acid" /> Connected
      </button>
    );
  }
  if (status === "pending_sent") {
    return (
      <button onClick={() => act("remove")} className={`btn btn-ghost ${size}`} title="Cancel request">
        <Clock className="w-4 h-4" /> Requested
      </button>
    );
  }
  if (status === "pending_received") {
    return (
      <div className="flex gap-2">
        <button onClick={() => act("accept")} className={`btn btn-acid ${size}`}>
          <Check className="w-4 h-4" /> Accept
        </button>
        <button onClick={() => act("remove")} className={`btn btn-ghost ${size}`} aria-label="Decline request">
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }
  return (
    <button onClick={() => act("request")} className={`btn btn-acid ${size}`}>
      <UserPlus className="w-4 h-4" /> Connect
    </button>
  );
}

/** Opens (or starts) a direct conversation with someone. */
export function MessageButton({
  handle,
  projectId,
  label = "Message",
  className = "btn btn-ghost",
}: {
  handle: string;
  projectId?: string;
  label?: string;
  className?: string;
}) {
  const { user, openAuth } = useAuth();
  const router = useRouter();
  if (!MODULES.messages) return null; // Messages are off for now (lib/features.ts)
  return (
    <button
      onClick={() => {
        if (!user) return openAuth("signup");
        const qs = new URLSearchParams({ to: handle });
        if (projectId) qs.set("project", projectId);
        router.push(`/messages?${qs}`);
      }}
      className={className}
    >
      <MessageCircle className="w-4 h-4" /> {label}
    </button>
  );
}
