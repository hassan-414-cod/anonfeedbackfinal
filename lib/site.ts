/** Name and address of the site, for page titles, link previews and the sitemap. */
export const SITE_NAME = "Anon-Feedback";
export const SITE_TITLE = "Anon-Feedback: real feedback from real people";
export const SITE_DESCRIPTION =
  "Share projects from any field, get honest feedback from real people instead of AI, connect, chat and sell your work. Use your name or stay anonymous.";

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");
