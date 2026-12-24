"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

/** The small number on a tab, link or icon. */
export function Count({ value, className }: { value?: number; className?: string }) {
  if (!value) return null;
  return (
    <span className={cn("min-w-5 h-5 px-1 rounded-full text-[11px] font-bold inline-flex items-center justify-center bg-alert text-white", className)}>
      {value > 99 ? "99+" : value}
    </span>
  );
}

export interface TabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
  /** The count is waiting for an answer, so it stands out. */
  alert?: boolean;
}

/** Tabs that switch what is below them. Arrow keys move between them. */
export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: TabItem<T>[]; value: T; onChange: (id: T) => void; label: string }) {
  const list = useRef<HTMLDivElement>(null);
  const move = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const at = (tabs.findIndex((t) => t.id === value) + step + tabs.length) % tabs.length;
    onChange(tabs[at].id);
    list.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[at]?.focus();
  };
  return (
    <div
      ref={list}
      role="tablist"
      aria-label={label}
      onKeyDown={move}
      className="flex gap-1 p-1 rounded-xl bg-panel border border-line w-fit max-w-full overflow-x-auto scrollbar-hide"
    >
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={cn(
              "px-4 h-9 rounded-lg text-sm font-bold whitespace-nowrap flex items-center gap-2",
              on ? "bg-acid text-on-acid" : "text-fog hover:text-paper",
            )}
          >
            {t.label}
            <Count value={t.count} className={on ? "bg-black/20 text-on-acid" : t.alert ? "" : "bg-panel-2 text-fog"} />
          </button>
        );
      })}
    </div>
  );
}

/** A row of small filters; one is always on. */
export function FilterChips<T extends string>({ options, value, onChange, label }: { options: { id: T; label: string }[]; value: T; onChange: (id: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn("chip min-h-8 px-3", value === o.id ? "text-acid border-acid/50" : "hover:text-paper")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
