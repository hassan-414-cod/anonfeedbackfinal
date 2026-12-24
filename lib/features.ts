/**
 * Which parts of the app are switched off. Right now nothing is: the whole site is live.
 *
 * To hide a module, add its path here (e.g. "/rooms" also hides "/rooms/123").
 * middleware.ts then sends those URLs to the home page. Remember to take its link out of
 * components/Navbar.tsx and components/Footer.tsx too.
 */
const HIDDEN_PATHS: string[] = [];

export function isEnabledPath(pathname: string): boolean {
  return !HIDDEN_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

/** Modules other parts of the UI link to; links are hidden while the module is off. */
export const MODULES = {
  profiles: isEnabledPath("/u"),
  network: isEnabledPath("/network"),
  messages: isEnabledPath("/messages"),
};
