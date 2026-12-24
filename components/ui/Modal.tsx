"use client";

import { useId, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useDialog } from "@/hooks/use-dialog";

/** A popup: a sheet from the bottom on phones, centred on larger screens. Render it only while open. */
export function Modal({ title, intro, onClose, children }: { title: string; intro?: string; onClose: () => void; children: ReactNode }) {
  const panel = useDialog<HTMLDivElement>(onClose);
  const id = useId();
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
        className="card fade-up w-full max-w-md p-6 sm:p-8 relative max-h-[92dvh] overflow-y-auto rounded-b-none sm:rounded-b-[1.25rem] outline-none"
      >
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 p-1 text-fog hover:text-paper">
          <X className="w-5 h-5" />
        </button>
        <h2 id={id} className="text-xl sm:text-2xl font-black pr-8">{title}</h2>
        {intro && <p className="text-fog text-sm mt-1">{intro}</p>}
        <div className="mt-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
