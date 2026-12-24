// Server only (used by app/project/[id]/page.tsx): a public project's title and picture, so a shared
// link shows them. Asked without the visitor's login, so nothing hidden can end up in a preview.
import type { Project } from "@/types";

export async function readPublicProject(id: string): Promise<Project | undefined> {
  const backend = process.env.BACKEND_URL;
  if (!backend || process.env.NEXT_PUBLIC_MOCK_API === "1" || process.env.NEXT_PUBLIC_SAMPLE_PROJECTS === "1") return undefined;
  try {
    const res = await fetch(`${backend}/api/projects/${encodeURIComponent(id)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    return res.ok ? (await res.json()).project : undefined;
  } catch {
    return undefined; // the page itself still loads
  }
}
