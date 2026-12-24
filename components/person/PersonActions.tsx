"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Clock, MessageCircle, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth-context";
import { useConfirm } from "@/lib/confirm-context";
import { MODULES } from "@/lib/features";
import { errorMessage } from "@/lib/format";
import { displayName, handleOf, isMasked, messageHref } from "@/lib/person";
import { acceptConnection, removeConnection, requestConnection } from "@/services/network";
import type { ConnectionStatus, Person } from "@/types";

type Size = "sm" | "md";

/** Connect, Requested, Accept or Connected, whichever fits. Keeps its own status after a click. */
export function ConnectButton({
  person,
  status: given,
  onChange,
  size = "md",
}: {
  person?: Person | null;
  /** When the list it is in already says so (e.g. incoming requests). */
  status?: ConnectionStatus;
  onChange?: (s: ConnectionStatus) => void;
  size?: Size;
}) {
  const { user, openAuth, toast } = useAuth();
  const confirm = useConfirm();
  const from = given || person?.connection_status || "none";
  const [status, setStatus] = useState<ConnectionStatus>(from);
  const [busy, setBusy] = useState(false);
  useEffect(() => setStatus(from), [from]);

  const handle = handleOf(person);
  if (!handle || status === "self" || isMasked(person) || !MODULES.network) return null;

  const run = async (action: () => Promise<unknown>, next: ConnectionStatus, message?: string) => {
    if (!user) return openAuth("signup");
    setBusy(true);
    try {
      await action();
      setStatus(next);
      onChange?.(next);
      if (message) toast(message, "success");
    } catch (e) {
      toast(errorMessage(e, "Couldn't update the connection."), "error");
    } finally {
      setBusy(false);
    }
  };
  const remove = () => run(() => removeConnection(handle), "none");

  if (status === "connected") {
    const ask = async () => {
      const yes = await confirm({
        title: `Remove ${displayName(person)}?`,
        message: "You'll no longer be connected. You can send a new request later.",
        confirm: "Remove connection",
        danger: true,
      });
      if (yes) remove();
    };
    return (
      <Button variant="ghost" size={size} loading={busy} onClick={ask} title="Remove connection">
        {!busy && <Check className="w-4 h-4 text-acid" />} Connected
      </Button>
    );
  }
  if (status === "pending_sent") {
    return (
      <Button variant="ghost" size={size} loading={busy} onClick={remove} title="Cancel request">
        {!busy && <Clock className="w-4 h-4" />} Requested
      </Button>
    );
  }
  if (status === "pending_received") {
    return (
      <div className="flex gap-2">
        <Button size={size} loading={busy} onClick={() => run(() => acceptConnection(handle), "connected", "You're connected.")}>
          {!busy && <Check className="w-4 h-4" />} Accept
        </Button>
        <Button variant="ghost" size={size} disabled={busy} onClick={remove} aria-label={`Decline ${displayName(person)}`}>
          <X className="w-4 h-4" />
        </Button>
      </div>
    );
  }
  return (
    <Button size={size} loading={busy} onClick={() => run(() => requestConnection(handle), "pending_sent", "Connection request sent.")}>
      {!busy && <UserPlus className="w-4 h-4" />} Connect
    </Button>
  );
}

/** Opens (or starts) a direct conversation with someone. */
export function MessageButton({ person, projectId, label = "Message", size = "md" }: { person?: Person | null; projectId?: string; label?: string; size?: Size }) {
  const { user, openAuth } = useAuth();
  const router = useRouter();
  const handle = handleOf(person);
  if (!handle || isMasked(person) || person?.connection_status === "self" || !MODULES.messages) return null;
  return (
    <Button variant="ghost" size={size} onClick={() => (user ? router.push(messageHref(handle, projectId)) : openAuth("signup"))}>
      <MessageCircle className="w-4 h-4" /> {label}
    </Button>
  );
}
