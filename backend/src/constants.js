// Shared product rules. Keep in sync with the frontend's lib/helpers.ts (display side only).

// A person's field and a project's category come from the same list.
const FIELDS = [
  "Technology & IT", "Software Development", "Data & AI", "Design & Creative", "Marketing & Sales",
  "Finance & Accounting", "Business & Startups", "Logistics & Supply Chain", "Engineering", "Healthcare",
  "Education", "Real Estate", "Legal", "Media & Content", "Research & Science", "Other",
];

module.exports = {
  FIELDS,
  CATEGORIES: FIELDS,
  CURRENCIES: ["USD", "EUR", "GBP", "PKR", "INR", "AED"],
  ROOM_TOPICS: ["Design Feedback", "Code Review", "Startup Ideas", "General Chat"],
  FREE_MAX_MB: 50,
  PRO_MAX_MB: 500,
};
