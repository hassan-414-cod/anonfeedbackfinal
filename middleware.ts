import { NextResponse, type NextRequest } from "next/server";
import { isEnabledPath } from "./lib/features";

/** Hidden modules (see lib/features.ts) redirect to the home page. */
export function middleware(req: NextRequest) {
  if (isEnabledPath(req.nextUrl.pathname)) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  // Skip the API proxy, Next.js internals and static files (anything with a dot).
  matcher: ["/((?!api/|_next/|.*\\..*).*)"],
};
