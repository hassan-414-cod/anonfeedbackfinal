/**
 * Which parts of the app are switched on.
 *
 * Live now: the account module (sign up, log in, profile setup), uploading a project,
 * Explore (everyone's projects + project pages) and the My projects dashboard. Everything
 * else (public profiles, Network, Messages, Rooms, Leaderboard, Billing, Admin, About) is
 * still in the code but hidden: middleware.ts sends those URLs back to the home page, and
 * the navbar/footer don't link to them.
 *
 * To bring a module back, add its paths here and its links in components/Navbar.tsx.
 * The full UI as it was before this switch is kept on the `ex-master-ui` branch.
 */

/** Pages anyone can open. A path also matches its sub-paths ("/project" matches "/project/123"). */
const ENABLED_PATHS = [
  "/", // home
  // account module (signup, create profile, login)
  "/signup",
  "/login",
  "/reset-password",
  "/onboarding",
  // upload project module
  "/upload",
  "/projects",
  // explore (everyone's projects) + project pages
  "/feed",
  "/project",
  // my projects dashboard
  "/dashboard",
];

/** Modules other parts of the UI link to; links are hidden while the module is off. */
export const MODULES = {
  profiles: isEnabledPath("/u/x"),
  network: isEnabledPath("/network"),
  messages: isEnabledPath("/messages"),
};

export function isEnabledPath(pathname: string): boolean {
  return ENABLED_PATHS.some((p) => (p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(p + "/")));
}

/** Where to send people after they finish signing up / logging in / uploading. */
export const AFTER_AUTH_PATH = "/projects?tab=new";
