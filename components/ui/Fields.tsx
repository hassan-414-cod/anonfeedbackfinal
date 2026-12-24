"use client";

import { useId, type ReactNode } from "react";
import { Search, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Label, control and help text. The control gets the id that ties them together. */
export function Field({
  label,
  note,
  help,
  children,
  className,
}: {
  label: string;
  /** Small text next to the label, e.g. "(optional)". */
  note?: string;
  help?: ReactNode;
  children: (id: string) => ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>
        {label} {note && <span className="normal-case tracking-normal">{note}</span>}
      </label>
      {children(id)}
      {help && <p className="text-xs text-fog mt-1.5">{help}</p>}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder, label, className }: { value: string; onChange: (v: string) => void; placeholder: string; label: string; className?: string }) {
  return (
    <div className={cn("relative w-full", className)}>
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-fog pointer-events-none" aria-hidden />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field pl-12 pr-10"
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-fog hover:text-paper">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

/** A big either/or choice with an icon and a line of explanation. */
export function ChoiceCard({ icon: Icon, title, text, selected, onSelect }: { icon: LucideIcon; title: string; text: string; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn("text-left p-4 rounded-xl border transition-colors", selected ? "border-acid bg-acid/10" : "border-line bg-panel hover:border-fog")}
    >
      <Icon className={cn("w-5 h-5 mb-2", selected ? "text-acid" : "text-fog")} aria-hidden />
      <div className="font-bold">{title}</div>
      <div className="text-xs text-fog mt-1">{text}</div>
    </button>
  );
}
