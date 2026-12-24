/** The site's main links, shared by the navbar, its menus and the footer. */
export interface NavLink {
  href: string;
  label: string;
}

export const MAIN_LINKS: NavLink[] = [
  { href: "/feed", label: "Explore" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/network", label: "Network" },
  { href: "/messages", label: "Messages" },
  { href: "/rooms", label: "Rooms" },
  { href: "/about", label: "How it works" },
];

/** On desktop these are in the footer; the small-screen menu lists them too. */
export const MORE_LINKS: NavLink[] = [
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/billing", label: "Plans" },
];

export const UPLOAD_HREF = "/projects?tab=new";

export const FOOTER_COLUMNS: { title: string; links: NavLink[] }[] = [
  {
    title: "Explore",
    links: [
      { href: "/feed", label: "Projects" },
      { href: "/feed?sale=1", label: "For sale" },
      { href: "/network", label: "People" },
      { href: "/rooms", label: "Chat rooms" },
      { href: "/leaderboard", label: "Leaderboard" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: UPLOAD_HREF, label: "Share a project" },
      { href: "/dashboard", label: "Dashboard" },
      { href: "/profile", label: "Profile" },
      { href: "/messages", label: "Messages" },
      { href: "/settings", label: "Settings" },
      { href: "/billing", label: "Plans" },
    ],
  },
  {
    title: "About",
    links: [
      { href: "/about", label: "How it works" },
      { href: "/guidelines", label: "Community rules" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
];
