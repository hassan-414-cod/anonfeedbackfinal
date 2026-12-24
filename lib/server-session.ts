// Server only (used by app/layout.tsx): who is logged in, asked before the page is sent so the
// navbar is right from the first paint.
import { cookies } from "next/headers";
import type { Session } from "./auth-context";

const COOKIE = "af_session";
const SIGNED_OUT: Session = { user: null, profile: null };

/** undefined = couldn't find out, so the browser asks as the page loads. */
export async function readSession(): Promise<Session | undefined> {
  const token = cookies().get(COOKIE)?.value;
  if (process.env.NEXT_PUBLIC_MOCK_API === "1" || process.env.NEXT_PUBLIC_SAMPLE_PROJECTS === "1") return undefined;
  if (!token) return SIGNED_OUT;
  const backend = process.env.BACKEND_URL || "http://localhost:4000";
  try {
    const res = await fetch(`${backend}/api/me`, {
      // "peek": don't extend the session here, a renewed cookie couldn't reach the browser.
      headers: { cookie: `${COOKIE}=${encodeURIComponent(token)}`, "x-session-peek": "1" },
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
    });
    return res.ok ? await res.json() : undefined;
  } catch {
    return undefined;
  }
}
