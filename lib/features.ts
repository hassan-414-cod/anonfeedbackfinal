/**
 * Which parts of the app are switched on.
 *
 * For now only the account module (sign up, log in, profile setup) and uploading a project
 * are live. Everything else (Explore, project pages, profiles, Network, Messages, Rooms,
 * Leaderboard, Billing, Admin, About) is still in the code but hidden: middleware.ts sends
 * those URLs back to the home page, and the navbar/footer don't link to them.
 *
 * To bring a module back, add its paths here and its links in components/Navbar.tsx.
 * The full UI as it was before this switch is kept on the `ex-master-ui` branch.
 */

/** Pages anyone can open. A path also matches its sub-paths ("/projects" matches "/projects?tab=new"). */
export const ENABLED_PATHS = [
  "/", // home
  // account module (signup, create profile, login)
  "/signup",
  "/login",
  "/reset-password",
  "/onboarding",
  // upload project module
  "/upload",
  "/projects",
];

export function isEnabledPath(pathname: string) {
  return ENABLED_PATHS.some((p) => (p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(p + "/")));
}

/** Where to send people after they finish signing up / logging in / uploading. */
export const AFTER_AUTH_PATH = "/projects?tab=new";
