import { useCallback } from "react";
import { useQuery } from "@/hooks/use-query";
import { getMyProjects } from "@/services/account";
import type { Project } from "@/types";

/** The logged in person's own projects, with changes shown at once. `uid` null = not logged in. */
export function useMyProjects(uid: string | null) {
  const { data, error, loading, reload, setData } = useQuery(uid && `my-projects:${uid}`, getMyProjects);
  const change = useCallback(
    (id: string, changes: Partial<Project>) => setData((list) => list.map((p) => (p.id === id ? { ...p, ...changes } : p))),
    [setData],
  );
  const remove = useCallback((id: string) => setData((list) => list.filter((p) => p.id !== id)), [setData]);
  return { projects: data, error, loading, reload, change, remove };
}
