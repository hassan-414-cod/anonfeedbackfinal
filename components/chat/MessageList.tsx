"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The scrolling part of a chat. Follows new messages, except while the reader has scrolled up;
 * a message of their own always scrolls down.
 */
export function MessageList({ lastId, lastIsMine, children }: { lastId?: string; lastIsMine?: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);

  useEffect(() => {
    const el = box.current;
    if (el && (atBottom.current || lastIsMine)) el.scrollTop = el.scrollHeight;
  }, [lastId, lastIsMine]);

  return (
    <div
      ref={box}
      role="log"
      aria-label="Messages"
      tabIndex={0}
      onScroll={(e) => {
        const el = e.currentTarget;
        atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      }}
      className="flex-grow overflow-y-auto min-h-0 p-4 sm:px-6 sm:py-5 space-y-4 flex flex-col"
    >
      {children}
    </div>
  );
}

export const Bubble = ({ mine, children }: { mine: boolean; children: ReactNode }) => (
  <div
    className={cn(
      "w-fit max-w-full rounded-2xl px-4 py-2.5 text-sm text-left whitespace-pre-wrap break-words",
      mine ? "bg-acid text-on-acid rounded-br-md" : "bg-panel-2 rounded-bl-md",
    )}
  >
    {children}
  </div>
);
