/**
 * GET /api/link-preview?url=https://example.com
 * → { url, title, description, image, site_name }
 *
 * Reads a website's Open Graph / Twitter card tags so link projects get a cover picture.
 * Browsers can't read other sites (CORS), so this runs on the Next.js server.
 * This app route wins over the /api/* → backend rewrite in next.config.mjs.
 *
 * Safety: only http(s) on ports 80/443, the host must resolve to public IPs only (no
 * localhost, private, link-local or metadata addresses), redirects are re-checked,
 * 6 s timeout, and at most 512 KB of HTML is read.
 */
import { NextResponse } from "next/server";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export const runtime = "nodejs";

const MAX_BYTES = 512 * 1024;
const MAX_REDIRECTS = 3;

function isPrivateIp(ip: string) {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19)) || a >= 224
    );
  }
  const v = ip.toLowerCase();
  if (v.startsWith("::ffff:")) return isPrivateIp(v.slice(7));
  return v === "::" || v === "::1" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe8") || v.startsWith("fe9") || v.startsWith("fea") || v.startsWith("feb") || v.startsWith("ff");
}

async function assertPublic(u: URL) {
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error("Only http(s) links are supported.");
  if (u.port && u.port !== "80" && u.port !== "443") throw new Error("That port isn't allowed.");
  if (u.username || u.password) throw new Error("Links with credentials aren't allowed.");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal") || host.endsWith(".local")) {
    throw new Error("That address isn't public.");
  }
  const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) throw new Error("That address isn't public.");
}

async function fetchHtml(start: string) {
  let current = new URL(start);
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    await assertPublic(current);
    const res = await fetch(current, {
      redirect: "manual",
      signal: AbortSignal.timeout(6000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; LinkPreviewBot/1.0)", Accept: "text/html,application/xhtml+xml" },
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      current = new URL(res.headers.get("location")!, current);
      continue;
    }
    if (!res.ok) throw new Error(`The site answered ${res.status}.`);
    const type = res.headers.get("content-type") || "";
    if (!type.includes("html")) return { finalUrl: current, html: "" };

    // Read at most MAX_BYTES; the <head> is near the top.
    const reader = res.body?.getReader();
    let html = "";
    let size = 0;
    if (reader) {
      const decoder = new TextDecoder();
      while (size < MAX_BYTES) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        html += decoder.decode(value, { stream: true });
        if (/<\/head>/i.test(html)) break;
      }
      reader.cancel().catch(() => {});
    }
    return { finalUrl: current, html };
  }
  throw new Error("Too many redirects.");
}

const decode = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();

function meta(html: string, keys: string[]) {
  for (const key of keys) {
    // property/name before or after content
    const a = new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]*content=["']([^"']+)["']`, "i").exec(html);
    if (a) return decode(a[1]);
    const b = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${key}["']`, "i").exec(html);
    if (b) return decode(b[1]);
  }
  return "";
}

export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get("url") || "";
  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return NextResponse.json({ error: { code: "invalid_url", message: "Enter a valid link." } }, { status: 400 });
  }

  try {
    const { finalUrl, html } = await fetchHtml(target.toString());
    const abs = (v: string) => {
      if (!v) return "";
      try {
        const u = new URL(v, finalUrl);
        return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : "";
      } catch {
        return "";
      }
    };
    const titleTag = /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1] || "";
    const icon = /<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]*href=["']([^"']+)["']/i.exec(html)?.[1] || "/favicon.ico";

    return NextResponse.json(
      {
        url: finalUrl.toString(),
        title: (meta(html, ["og:title", "twitter:title"]) || decode(titleTag)).slice(0, 200),
        description: meta(html, ["og:description", "twitter:description", "description"]).slice(0, 400),
        image: abs(meta(html, ["og:image:secure_url", "og:image", "og:image:url", "twitter:image", "twitter:image:src"])),
        site_name: meta(html, ["og:site_name"]) || finalUrl.hostname.replace(/^www\./, ""),
        icon: abs(icon),
      },
      { headers: { "Cache-Control": "public, max-age=3600" } },
    );
  } catch (e: any) {
    const message = e?.name === "TimeoutError" ? "The site took too long to answer." : e?.message || "Couldn't read that site.";
    return NextResponse.json({ error: { code: "preview_failed", message } }, { status: 422 });
  }
}
