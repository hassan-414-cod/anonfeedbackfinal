import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Pages that are only about the person looking at them have nothing for a search engine. */
const PERSONAL = ["/admin", "/dashboard", "/messages", "/notifications", "/onboarding", "/profile", "/projects", "/reset-password", "/settings", "/api/"];

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: PERSONAL }, sitemap: `${SITE_URL}/sitemap.xml` };
}
