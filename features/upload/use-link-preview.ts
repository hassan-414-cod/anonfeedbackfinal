import { useEffect, useState } from "react";
import { errorMessage } from "@/lib/format";
import { fetchLinkPreview, type LinkPreview } from "@/lib/image";

type State = { status: "idle" | "loading" } | { status: "ok"; preview: LinkPreview } | { status: "error"; message: string };

function webAddress(text: string) {
  try {
    const url = new URL(text.trim());
    return /^https?:$/.test(url.protocol) && url.hostname.includes(".") ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Reads a website's title and picture a moment after its address is typed. */
export function useLinkPreview(text: string, enabled: boolean): State {
  const [state, setState] = useState<State>({ status: "idle" });
  const address = enabled ? webAddress(text) : null;

  useEffect(() => {
    setState({ status: "idle" });
    if (!address) return;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setState({ status: "loading" });
      try {
        setState({ status: "ok", preview: await fetchLinkPreview(address, ctrl.signal) });
      } catch (e) {
        if (!ctrl.signal.aborted) setState({ status: "error", message: errorMessage(e, "Couldn't read that site.") });
      }
    }, 600);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [address]);

  return state;
}
