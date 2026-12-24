import type { DownloadPermission, ProjectType, ReportReason, Room } from "@/types";

/**
 * Fields a person works in, and the field a project belongs to. One list for both, so
 * "people in Finance" and "Finance projects" always line up.
 * NOTE: the backend's CATEGORIES enum (backend/src/constants.js) must match this list.
 */
export const FIELDS = [
  "Technology & IT",
  "Software Development",
  "Data & AI",
  "Design & Creative",
  "Marketing & Sales",
  "Finance & Accounting",
  "Business & Startups",
  "Logistics & Supply Chain",
  "Engineering",
  "Healthcare",
  "Education",
  "Real Estate",
  "Legal",
  "Media & Content",
  "Research & Science",
  "Other",
];

/** Project categories are the same as fields. */
export const CATEGORIES = FIELDS;

/** Who can download a project's file. `on_request` = people ask, the owner approves each one. */
export const DOWNLOAD_OPTIONS: { value: DownloadPermission; label: string; help: string }[] = [
  { value: "download_allowed", label: "Download allowed", help: "Anyone can download the file." },
  { value: "on_request", label: "Download on request", help: "People ask first; you approve each request in your dashboard." },
  { value: "view_only", label: "No download (view only)", help: "People can view it on the page but can't download it." },
  { value: "off", label: "Hide the file", help: "Only the description is shown." },
];

export const PROJECT_TYPES: { id: ProjectType; label: string }[] = [
  { id: "link", label: "Website Link" },
  { id: "doc", label: "Document" },
  { id: "code", label: "Code Snippet" },
  { id: "image", label: "Image / Design" },
  { id: "video", label: "Video Demo" },
];

export const CURRENCIES = ["USD", "EUR", "GBP", "PKR", "INR", "AED"];

/** Plan limits. The server enforces them; these are for the text on screen. */
export const FREE_MAX_UPLOADS = 5;
export const FREE_MAX_MB = 50;
export const PRO_MAX_MB = 500;
export const FREE_REVIEWS_PER_DAY = 15;

export const TITLE_MAX = 80;
export const DESCRIPTION_MAX = 2000;

export const REPORT_REASONS: ReportReason[] = ["Spam", "Abuse", "Irrelevant", "Other"];

export const DEFAULT_ROOMS: Room[] = [
  { id: "design-roast", name: "Design Roast", topic: "Design Feedback", description: "Brutally honest takes on UI, UX and visuals." },
  { id: "code-review", name: "Code Review & Architecture", topic: "Code Review", description: "Paste a snippet, get it picked apart." },
  { id: "startup-ideas", name: "Startup Ideas Validation", topic: "Startup Ideas", description: "Pitch it. Nobody knows who you are." },
  { id: "general", name: "General Chat", topic: "General Chat", description: "Anything goes. Nothing is traced." },
];

export const ROOM_TOPICS = ["Design Feedback", "Code Review", "Startup Ideas", "General Chat"];
