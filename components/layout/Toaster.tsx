"use client";

import { X } from "lucide-react";
import { useToastList, type ToastKind } from "@/lib/toast-context";
import { cn } from "@/lib/utils";

const LOOK: Record<ToastKind, string> = {
  success: "border-acid/50 text-acid",
  error: "border-alert/50 text-alert",
  info: "border-line text-paper",
};

export default function Toaster() {
  const { toasts, dismiss } = useToastList();
  return (
    <div role="status" aria-live="polite" className="fixed bottom-4 right-4 left-4 sm:left-auto z-[200] flex flex-col gap-2 items-end pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className={cn("fade-up pointer-events-auto max-w-sm w-full sm:w-auto pl-4 pr-2 py-2.5 rounded-xl border bg-panel text-sm font-medium shadow-2xl flex items-center gap-2", LOOK[t.kind])}>
          <span className="flex-grow break-words min-w-0">{t.message}</span>
          <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss" className="p-1 text-fog hover:text-paper shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
