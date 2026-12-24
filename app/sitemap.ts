import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const PUBLIC = ["", "/feed", "/network", "/rooms", "/leaderboard", "/about", "/billing", "/guidelines", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC.map((path) => ({ url: `${SITE_URL}${path}`, changeFrequency: path === "/feed" ? "daily" : "weekly" }));
}
