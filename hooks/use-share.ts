import { useCallback } from "react";
import { useToast } from "@/lib/toast-context";

/** Opens the phone's share sheet, or copies the link where there isn't one. */
export function useShare() {
  const toast = useToast();
  return useCallback(
    async ({ title, text, url }: { title: string; text?: string; url: string }) => {
      try {
        if (navigator.share) return await navigator.share({ title, text, url });
        await navigator.clipboard.writeText(url);
        toast("Link copied.", "success");
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") return; // they closed the share sheet
        toast(`Copy this link: ${url}`, "info");
      }
    },
    [toast],
  );
}
