import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Tabs and filters kept in the address, so a link, a reload and the back button keep them.
 * Empty values are left out.
 */
export function useUrlState() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const set = useCallback(
    (changes: Record<string, string | undefined>) => {
      const next = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      const qs = next.toString();
      if (`?${qs}` === (window.location.search || "?")) return;
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname],
  );

  return { get: (key: string) => params.get(key) || "", set };
}

/** The value when it is one of the allowed ones, otherwise the first. */
export const oneOf = <T extends string>(allowed: readonly T[], value: string): T =>
  allowed.includes(value as T) ? (value as T) : allowed[0];
