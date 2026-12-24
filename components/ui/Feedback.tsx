import type { ReactNode } from "react";
import { Loader2, TriangleAlert, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";

/** What a page shows while it loads, when there is nothing, and when something failed. */

export const Spinner = ({ className }: { className?: string }) => (
  <Loader2 className={cn("w-8 h-8 animate-spin text-acid", className)} aria-hidden />
);

export function Loading({ label = "Loading", className }: { label?: string; className?: string }) {
  return (
    <div role="status" className={cn("py-20 flex justify-center", className)}>
      <Spinner />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn("animate-pulse rounded-lg bg-panel-2", className)} />
);

/** Placeholder with the shape of the project grid, so the page doesn't jump when it arrives. */
export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div role="status" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <span className="sr-only">Loading</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card overflow-hidden" aria-hidden>
          <Skeleton className="h-44 rounded-none" />
          <div className="p-5 space-y-3">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">Loading</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card p-5 flex items-center gap-4" aria-hidden>
          <Skeleton className="w-10 h-10 rounded-full shrink-0" />
          <div className="flex-grow space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon?: LucideIcon;
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="card border-dashed py-14 px-6 text-center">
      {Icon && <Icon className="w-10 h-10 text-fog mx-auto mb-3" aria-hidden />}
      {title && <p className="font-bold text-lg mb-1">{title}</p>}
      {children && <div className="text-fog text-sm max-w-md mx-auto">{children}</div>}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

export function ErrorState({ title = "Couldn't load this.", message, onRetry }: { title?: string; message?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="card border-dashed py-14 px-6 text-center">
      <TriangleAlert className="w-10 h-10 text-alert mx-auto mb-3" aria-hidden />
      <p className="font-bold text-lg mb-1">{title}</p>
      <p className="text-fog text-sm max-w-md mx-auto">{message || "Check your connection and try again."}</p>
      {onRetry && (
        <Button onClick={onRetry} className="mt-5">
          Try again
        </Button>
      )}
    </div>
  );
}

/** A full-page message: not found, not allowed. */
export function PageMessage({ code, title, children, action }: { code?: string; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="px-4 py-24 text-center flex-grow flex flex-col items-center justify-center">
      {code && <div className="mono text-acid text-6xl font-black mb-4">{code}</div>}
      <h1 className="text-2xl font-black mb-2">{title}</h1>
      {children && <p className="text-fog max-w-md">{children}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

export function Alert({ children, className }: { children: ReactNode; className?: string }) {
  if (!children) return null;
  return (
    <div role="alert" className={cn("bg-alert/10 border border-alert/40 text-alert p-3 rounded-lg text-sm", className)}>
      {children}
    </div>
  );
}
