import { useCallback, useEffect, useRef, useState } from "react";

interface State<T> {
  key: string | null;
  data?: T;
  error?: Error & { code?: string; status?: number };
}

/**
 * Loads data for a page: `key` names what is loaded (a new key loads again, null waits), `fetcher`
 * gets it. Late answers for an old key are ignored.
 *
 *   const { data, error, loading, reload, setData } = useQuery(`project:${id}`, () => getProject(id));
 */
export function useQuery<T>(
  key: string | null,
  fetcher: () => Promise<T>,
  { keepPrevious = false, every }: { keepPrevious?: boolean; every?: number } = {},
) {
  const [state, setState] = useState<State<T>>({ key: null });
  const latest = useRef(fetcher);
  latest.current = fetcher;
  const run = useRef(0);

  const load = useCallback(async () => {
    if (key === null) return;
    const id = ++run.current;
    try {
      const data = await latest.current();
      if (id === run.current) setState({ key, data });
    } catch (e) {
      const error = e instanceof Error ? e : new Error("Something went wrong. Try again.");
      // A failed refresh keeps what is already on screen.
      if (id === run.current) setState((s) => ({ key, data: s.key === key ? s.data : undefined, error }));
    }
  }, [key]);

  useEffect(() => {
    load();
    const timer = every ? setInterval(() => document.visibilityState === "visible" && load(), every) : undefined;
    return () => {
      run.current++;
      clearInterval(timer);
    };
  }, [load, every]);

  const reload = useCallback(() => {
    setState((s) => (s.data === undefined ? { key: null } : s)); // back to "loading" after an error
    return load();
  }, [load]);

  const setData = useCallback((change: T | ((prev: T) => T)) => {
    setState((s) =>
      typeof change !== "function" ? { ...s, data: change } : s.data === undefined ? s : { ...s, data: (change as (p: T) => T)(s.data) },
    );
  }, []);

  const current = key !== null && state.key === key;
  return {
    data: current || keepPrevious ? state.data : undefined,
    error: current ? state.error : undefined,
    /** No answer for this key yet. */
    loading: !current,
    reload,
    setData,
  };
}
