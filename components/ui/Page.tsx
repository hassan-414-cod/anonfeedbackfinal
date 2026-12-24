import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/** The frame every page sits in: same edges and spacing everywhere. */
export function Page({ children, narrow = false, className }: { children: ReactNode; narrow?: boolean; className?: string }) {
  return (
    <div className={cn("w-full flex-grow flex flex-col px-4 sm:px-6 lg:px-8 py-8", narrow && "max-w-4xl mx-auto", className)}>
      {children}
    </div>
  );
}

export function PageHeader({ title, intro, eyebrow, action }: { title: ReactNode; intro?: ReactNode; eyebrow?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
      <div>
        {eyebrow && <div className="chip mb-3">{eyebrow}</div>}
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{title}</h1>
        {intro && <p className="text-fog mt-1 max-w-2xl">{intro}</p>}
      </div>
      {action && <div className="shrink-0 self-start sm:self-auto">{action}</div>}
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 self-start text-sm font-bold text-fog hover:text-acid mb-6">
      <ArrowLeft className="w-4 h-4" aria-hidden /> {children}
    </Link>
  );
}

export function StatTiles({ stats, className }: { stats: { label: string; value: ReactNode }[]; className?: string }) {
  return (
    <dl className={cn("grid gap-3", className)}>
      {stats.map((s) => (
        <div key={s.label} className="card px-4 py-3 flex flex-col-reverse justify-end">
          <dt className="mono text-[10px] uppercase tracking-widest text-fog">{s.label}</dt>
          <dd className="text-2xl font-black">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
