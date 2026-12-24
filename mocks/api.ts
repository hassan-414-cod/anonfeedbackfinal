/**
 * Sample-data mode for frontend work without the Express backend.
 *
 * Turned on by NEXT_PUBLIC_MOCK_API=1 (see .env.local). It answers the same paths as the
 * real API (see backend/API.md), plus the new ones the redesigned UI needs (documented in
 * docs/backend-requests.md). Data lives in memory and in localStorage, so it survives a reload.
 * The live site uses it too, starting logged out, until there is a backend
 * (SAMPLE_PREVIEW in lib/api.ts).
 */

import { generateHandle } from "@/lib/person";
import { createSampleData, SAMPLE_USER, type Json, type SampleData } from "./seed";

export class MockError extends Error {
  code: string;
  status: number;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** The live site without a backend (SAMPLE_PREVIEW in lib/api.ts): visitors start logged out. */
const PREVIEW = process.env.NEXT_PUBLIC_MOCK_API !== "1";
const KEY = PREVIEW ? "af-preview-v1" : "af-mock-v2";
/** The emailed sign-up code, in sample mode only. */
export const SAMPLE_CODE = "123456";

const seed = () => createSampleData(PREVIEW ? null : SAMPLE_USER);
let state: SampleData | null = null;
// Another tab saved: read its copy next time, so this tab doesn't write older data over it.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY || e.key === null) state = null;
  });
}

function db(): SampleData {
  if (state) return state;
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        // Older saved sample data predates these lists; keep the user's data and add them.
        saved.downloadRequests ||= [];
        saved.buyRequests ||= [];
        saved.pendingSignups ||= [];
        saved.reports ||= [];
        return (state = saved);
      }
    } catch {}
  }
  return (state = seed());
}
function save() {
  if (typeof window !== "undefined" && state) localStorage.setItem(KEY, JSON.stringify(state));
}
export function resetMockData() {
  state = seed();
  if (PREVIEW) localStorage.removeItem(KEY);
  else save();
}
const id = (p: string) => `${p}${++db().seq}`;

/* ------------------------------------------------------------------ shapes */

const person = (h: string) => db().people.find((p) => p.handle === h);

function connectionWith(other: string) {
  const s = db();
  return s.connections.find((c) => (c.a === s.me && c.b === other) || (c.b === s.me && c.a === other));
}
function connectionStatus(other: string) {
  const c = connectionWith(other);
  if (!c) return "none";
  if (c.status === "connected") return "connected";
  return c.from === db().me ? "pending_sent" : "pending_received";
}
const connectedHandles = (h: string) =>
  db().connections.filter((c) => c.status === "connected" && (c.a === h || c.b === h)).map((c) => (c.a === h ? c.b : c.a));

function publicPerson(p: Json) {
  const s = db();
  return {
    handle: p.handle,
    anonymous_handle: p.handle,
    identity_mode: p.identity_mode,
    display_name: p.identity_mode === "named" ? p.display_name : null,
    field: p.field,
    headline: p.headline,
    company: p.company,
    bio: p.bio,
    builder_score: p.builder_score || 0,
    reviewer_score: p.reviewer_score || 0,
    projects_count: s.projects.filter((x) => x.owner_handle === p.handle && x.visibility === "public").length,
    connections_count: connectedHandles(p.handle).length,
    connection_status: p.handle === s.me ? "self" : connectionStatus(p.handle),
    is_me: p.handle === s.me,
    joined_at: p.created_at,
  };
}

function meJson() {
  const s = db();
  const p = s.me && person(s.me);
  if (!p) return { user: null, profile: null };
  return {
    user: { uid: p.handle, email: p.email || "you@example.com", role: PREVIEW ? "user" : "admin" }, // locally the moderation page can be used
    profile: {
      ...publicPerson(p),
      display_name: p.display_name,
      email: p.email || "you@example.com",
      subscription_status: p.subscription_status || "inactive",
      onboarded: !!p.onboarded,
      // Like the real backend: an anonymous session is marked and carries no name.
      anonymous: p.identity_mode === "anonymous",
    },
  };
}

function projectJson(p: Json) {
  const s = db();
  const owner = person(p.owner_handle);
  const isOwner = p.owner_handle === s.me;
  const myDl = s.downloadRequests.filter((r) => r.project_id === p.id && r.requester === s.me).pop();
  const myBuy = s.buyRequests.filter((r) => r.project_id === p.id && r.buyer === s.me).pop();
  const pendingDl = s.downloadRequests.filter((r) => r.project_id === p.id && r.status === "pending").length;
  const newBuy = s.buyRequests.filter((r) => r.project_id === p.id && r.status === "new").length;
  return {
    ...p,
    is_owner: isOwner,
    feedback_count: s.feedback.filter((f) => f.project_id === p.id).length,
    owner: owner ? publicPerson(owner) : { handle: p.owner_handle, anonymous_handle: p.owner_handle },
    file_url: p.file_name && (p.download_permission !== "off" || isOwner) ? p.file_url || "#" : undefined,
    views: p.views || 0,
    downloads: p.downloads || 0,
    // viewer's own requests (null when none)
    my_download_request: myDl ? myDl.status : null,
    my_buy_request: myBuy ? myBuy.status : null,
    // owner-only counters
    ...(isOwner
      ? {
          download_requests_count: s.downloadRequests.filter((r) => r.project_id === p.id).length,
          download_requests_pending: pendingDl,
          buy_requests_count: s.buyRequests.filter((r) => r.project_id === p.id).length,
          buy_requests_new: newBuy,
        }
      : {}),
  };
}

function canDownload(p: Json) {
  const s = db();
  if (p.owner_handle === s.me) return true;
  if (p.download_permission === "download_allowed") return true;
  return (
    p.download_permission === "on_request" &&
    s.downloadRequests.some((r) => r.project_id === p.id && r.requester === s.me && r.status === "approved")
  );
}

function requestJson(r: Json, kind: "download" | "buy") {
  const s = db();
  const p = s.projects.find((x) => x.id === r.project_id);
  const who = person(kind === "download" ? r.requester : r.buyer);
  return {
    id: r.id,
    status: r.status,
    message: r.message || "",
    ...(kind === "buy" ? { offer: r.offer ?? null, currency: r.currency || p?.currency || "USD" } : {}),
    created_at: r.created_at,
    project: p ? { id: p.id, title: p.title, price: p.price, currency: p.currency, for_sale: p.for_sale } : null,
    person: who ? publicPerson(who) : null,
  };
}

function sentJson(r: Json, kind: "download" | "buy") {
  const owner = person(db().projects.find((p) => p.id === r.project_id)?.owner_handle);
  return { ...requestJson(r, kind), kind, person: owner ? publicPerson(owner) : null };
}

/** Their messages since my last one that I haven't opened. */
function unreadFrom(other: string, me: string) {
  const { messages } = db();
  const mine = Math.max(0, ...messages.filter((m) => m.from === me && m.to === other).map((m) => +new Date(m.created_at)));
  return messages.filter((m) => m.from === other && m.to === me && !m.read && +new Date(m.created_at) > mine).length;
}

/** What a report is about, for the moderation page. */
function reported(r: Json): { text?: string; author?: string } {
  const s = db();
  const find = (list: Json[]) => list.find((x) => x.id === r.target_id);
  if (r.target_type === "project") return { text: find(s.projects)?.title, author: find(s.projects)?.owner_handle };
  if (r.target_type === "message") return { text: find(s.roomMessages)?.text, author: find(s.roomMessages)?.author_handle };
  if (r.target_type === "direct_message") return { text: find(s.messages)?.text, author: find(s.messages)?.from };
  const f = find(s.feedback);
  return { text: f && ([f.whats_good, f.whats_improvable, f.suggested_next_step].filter(Boolean).join("\n") || "(vote only)"), author: f?.reviewer_handle };
}
function hide(r: Json) {
  const s = db();
  const keep = (x: Json) => x.id !== r.target_id;
  if (r.target_type === "project") s.projects = s.projects.filter(keep);
  else if (r.target_type === "message") s.roomMessages = s.roomMessages.filter(keep);
  else if (r.target_type === "direct_message") s.messages = s.messages.filter(keep);
  else s.feedback = s.feedback.filter(keep);
}

function feedbackJson(f: Json) {
  const s = db();
  const proj = s.projects.find((p) => p.id === f.project_id);
  const reviewer = person(f.reviewer_handle);
  return {
    ...f,
    project_title: proj?.title,
    reviewer: reviewer ? publicPerson(reviewer) : null,
    is_mine: f.reviewer_handle === s.me,
    has_text: !!(f.whats_good || f.whats_improvable || f.suggested_next_step),
  };
}

const visibleToMe = (p: Json) => p.visibility !== "private" || p.owner_handle === db().me;

function requireMe() {
  const s = db();
  if (!s.me) throw new MockError(401, "unauthenticated", "Log in first.");
  return s.me;
}

/* ------------------------------------------------------------------ router */

export async function mockApi(path: string, method: string, body?: any): Promise<any> {
  await new Promise((r) => setTimeout(r, 120)); // feel like a network
  // Cover pictures are kept as data URLs so they survive a reload in sample mode.
  if (body && typeof Blob !== "undefined" && body.cover instanceof Blob) body.cover = await blobToDataUrl(body.cover);
  const s = db();
  const url = new URL(path, "http://mock");
  const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  const q = url.searchParams;
  const M = method.toUpperCase();
  const [a, b, c] = parts;

  const out = route();
  // Visitors who only look keep getting the latest samples; saving starts with the sample account.
  if (!PREVIEW || s.me || localStorage.getItem(KEY)) save();
  return out;

  function route(): any {
    /* auth */
    if (a === "me" && !b && M === "GET") return meJson();
    // Same steps as the real backend (backend/API.md → Auth). In sample mode the emailed
    // code is always SAMPLE_CODE and nothing is sent.
    if (a === "auth" && b === "signup" && !c) {
      const email = String(body?.email || "").trim().toLowerCase();
      if (s.people.some((p) => (p.email || "").toLowerCase() === email)) {
        throw new MockError(409, "email_exists", "That email already has an account. Log in instead.");
      }
      const ticket = id("t");
      s.pendingSignups = (s.pendingSignups || []).filter((x: Json) => x.email !== email);
      s.pendingSignups.push({ ticket, name: String(body?.name || "").trim(), email, password: String(body?.password || "") });
      console.info(`[sample mode] sign-up code for ${email}: ${SAMPLE_CODE}`);
      return { ticket, email };
    }
    if (a === "auth" && b === "signup" && (c === "verify" || c === "resend")) {
      const pending = (s.pendingSignups || []).find((x: Json) => x.ticket === body?.ticket);
      if (!pending) throw new MockError(400, "ticket_expired", "That sign-up expired. Start again.");
      if (c === "resend") return { ok: true };
      if (String(body?.code || "").trim() !== SAMPLE_CODE) throw new MockError(400, "wrong_code", `Wrong code. In sample mode it's ${SAMPLE_CODE}.`);
      s.pendingSignups = s.pendingSignups.filter((x: Json) => x !== pending);
      s.people.push({
        handle: generateHandle(), email: pending.email, password: pending.password, identity_mode: "named", display_name: pending.name,
        field: "", headline: "", company: "", bio: "", builder_score: 0, reviewer_score: 0, subscription_status: "inactive", onboarded: true,
        created_at: new Date().toISOString(),
      });
      return { ok: true };
    }
    if (a === "auth" && b === "login") {
      const email = String(body?.email || "").trim().toLowerCase();
      // Accounts made in sample mode check their password; the built-in sample people accept any.
      const p = email ? s.people.find((x) => (x.email || "").toLowerCase() === email) : undefined;
      if (!p || (p.password && p.password !== body?.password)) throw new MockError(401, "invalid_credentials", "Wrong email or password.");
      p.identity_mode = body?.anonymous ? "anonymous" : "named";
      if (!body?.anonymous && !p.display_name) p.display_name = email.split("@")[0];
      s.me = p.handle;
      return meJson();
    }
    if (a === "auth" && b === "password-reset" && c === "check") return { valid: true };
    if (a === "auth" && b === "sample") {
      s.me = s.people[0].handle; // the sample user, even if their handle was changed
      return meJson();
    }
    if (a === "auth" && b === "logout") {
      s.me = null;
      return { ok: true };
    }
    if (a === "auth") return { ok: true };

    /* me */
    if (a === "me" && b === "profile" && M === "PATCH") {
      const p = person(requireMe())!;
      const allowed = ["identity_mode", "display_name", "field", "headline", "company", "bio"];
      for (const k of allowed) if (body && k in body) p[k] = body[k];
      p.onboarded = true;
      return meJson();
    }
    if (a === "me" && b === "handle" && M === "POST") {
      const old = requireMe();
      const fresh = generateHandle();
      const swap = (h: string) => (h === old ? fresh : h);
      person(old)!.handle = fresh;
      s.projects.forEach((p) => (p.owner_handle = swap(p.owner_handle)));
      s.feedback.forEach((f) => (f.reviewer_handle = swap(f.reviewer_handle)));
      s.connections.forEach((x) => { x.a = swap(x.a); x.b = swap(x.b); x.from = swap(x.from); });
      s.messages.forEach((m) => { m.from = swap(m.from); m.to = swap(m.to); });
      s.roomMessages.forEach((m) => (m.author_handle = swap(m.author_handle)));
      s.downloadRequests.forEach((r) => (r.requester = swap(r.requester)));
      s.buyRequests.forEach((r) => (r.buyer = swap(r.buyer)));
      s.me = fresh;
      return meJson();
    }
    if (a === "me" && !b && M === "DELETE") {
      const me = requireMe();
      if (person(me) === s.people[0]) throw new MockError(403, "sample_account", "The sample account can't be deleted. Use \"reset\" at the bottom of the page to start over.");
      s.people = s.people.filter((p) => p.handle !== me);
      const gone = new Set(s.projects.filter((p) => p.owner_handle === me).map((p) => p.id));
      s.projects = s.projects.filter((p) => !gone.has(p.id));
      s.feedback = s.feedback.filter((f) => f.reviewer_handle !== me && !gone.has(f.project_id));
      s.connections = s.connections.filter((x) => x.a !== me && x.b !== me);
      s.messages = s.messages.filter((m) => m.from !== me && m.to !== me);
      s.roomMessages = s.roomMessages.filter((m) => m.author_handle !== me);
      s.downloadRequests = s.downloadRequests.filter((r) => r.requester !== me && !gone.has(r.project_id));
      s.buyRequests = s.buyRequests.filter((r) => r.buyer !== me && !gone.has(r.project_id));
      s.me = null;
      return { ok: true };
    }
    if (a === "me" && b === "plan") {
      person(requireMe())!.subscription_status = body?.status;
      return meJson();
    }
    if (a === "me" && b === "projects") {
      const me = requireMe();
      return { projects: s.projects.filter((p) => p.owner_handle === me).sort(byNew).map(projectJson) };
    }
    if (a === "me" && b === "feedback") {
      const me = requireMe();
      return { feedback: s.feedback.filter((f) => f.reviewer_handle === me).sort(byNew).map(feedbackJson) };
    }

    /* requests on my projects (new) */
    if (a === "me" && (b === "download-requests" || b === "buy-requests") && M === "GET") {
      const me = requireMe();
      const mine = new Set(s.projects.filter((p) => p.owner_handle === me).map((p) => p.id));
      const kind = b === "download-requests" ? "download" : "buy";
      const list = (kind === "download" ? s.downloadRequests : s.buyRequests).filter((r) => mine.has(r.project_id));
      return { requests: [...list].sort(byNew).map((r) => requestJson(r, kind)) };
    }
    /* what I asked for on other people's projects; `person` is the owner */
    if (a === "me" && b === "sent-requests") {
      const me = requireMe();
      const sent = [
        ...s.downloadRequests.filter((r) => r.requester === me).map((r) => sentJson(r, "download")),
        ...s.buyRequests.filter((r) => r.buyer === me).map((r) => sentJson(r, "buy")),
      ];
      return { requests: sent.sort(byNew) };
    }
    if ((a === "download-requests" || a === "buy-requests") && b && M === "PATCH") {
      const me = requireMe();
      const kind = a === "download-requests" ? "download" : "buy";
      const list = kind === "download" ? s.downloadRequests : s.buyRequests;
      const r = list.find((x) => x.id === b);
      const p = r && s.projects.find((x) => x.id === r.project_id);
      if (!r || !p || p.owner_handle !== me) throw new MockError(404, "not_found", "Request not found.");
      const allowed = kind === "download" ? ["approved", "declined"] : ["accepted", "declined"];
      if (!allowed.includes(body?.status)) throw new MockError(400, "bad_status", "Unknown status.");
      r.status = body.status;
      return { request: requestJson(r, kind) };
    }

    /* public */
    if (a === "stats") return { users: s.people.length, projects: s.projects.filter((p) => p.visibility === "public").length, feedback: s.feedback.length };
    if (a === "leaderboard") {
      const col = q.get("by") === "reviewer" ? "reviewer_score" : "builder_score";
      return { users: [...s.people].filter((p) => p[col] > 0).sort((x, y) => y[col] - x[col]).map((p) => ({ id: p.handle, ...publicPerson(p) })) };
    }
    if (a === "reports") {
      requireMe();
      s.reports.push({ id: id("rp"), target_type: body?.target_type, target_id: String(body?.target_id), project_id: body?.project_id || null, reason: body?.reason, created_at: new Date().toISOString() });
      return { ok: true };
    }

    /* projects */
    if (a === "projects" && !b && M === "GET") {
      let list = s.projects.filter((p) => p.visibility === "public");
      const cat = q.get("category");
      if (cat) list = list.filter((p) => p.category === cat);
      if (q.get("for_sale") === "1") list = list.filter((p) => p.for_sale);
      const limit = Number(q.get("limit") || 50);
      return { projects: list.sort(byNew).slice(0, limit).map(projectJson) };
    }
    if (a === "projects" && !b && M === "POST") {
      const me = requireMe();
      const f = body as Json;
      const p: Json = {
        id: id("p"), owner_handle: me, title: f.title, category: f.category, description: f.description, type: f.type,
        link_or_file_url: f.url, code_snippet: f.code, download_permission: f.permission || "view_only",
        visibility: f.visibility || "public", for_sale: f.for_sale === "true", price: f.price ? Number(f.price) : null, currency: f.currency || "USD",
        upvotes: 0, downvotes: 0, views: 0, downloads: 0, created_at: new Date().toISOString(),
      };
      if (f.file instanceof File) {
        p.file_name = f.file.name;
        p.file_type = f.file.type;
        p.file_size = f.file.size;
        p.file_url = URL.createObjectURL(f.file); // lasts until reload in sample mode
      }
      if (typeof f.cover === "string" && f.cover.startsWith("data:")) p.cover_image_url = f.cover;
      else if (typeof f.cover_url === "string" && /^https?:\/\//.test(f.cover_url)) p.cover_image_url = f.cover_url;
      s.projects.push(p);
      return { id: p.id };
    }
    if (a === "projects" && b) {
      const p = s.projects.find((x) => x.id === b);
      if (!p || !visibleToMe(p)) throw new MockError(404, "not_found", "Project not found.");
      if (!c && M === "GET") return { project: projectJson(p) };

      // Owner's own cover picture (multipart field `cover`), or back to the automatic one.
      if (c === "cover") {
        if (p.owner_handle !== s.me) throw new MockError(403, "forbidden", "Not your project.");
        if (M === "DELETE") {
          p.cover_image_url = null;
          return { cover_image_url: null };
        }
        if (typeof body?.cover !== "string") throw new MockError(400, "cover_required", "Choose an image.");
        p.cover_image_url = body.cover;
        return { cover_image_url: p.cover_image_url };
      }

      // Counted once per page visit by anyone except the owner.
      if (c === "view" && M === "POST") {
        if (p.owner_handle !== s.me) p.views = (p.views || 0) + 1;
        return { views: p.views || 0 };
      }
      // Returns the file link when this viewer may download it, and counts the download.
      if (c === "download" && M === "POST") {
        if (!p.file_name) throw new MockError(404, "no_file", "This project has no file.");
        if (!canDownload(p)) {
          throw new MockError(403, p.download_permission === "on_request" ? "request_required" : "download_off",
            p.download_permission === "on_request" ? "Ask the owner for access first." : "The owner turned off downloads.");
        }
        if (p.owner_handle !== s.me) p.downloads = (p.downloads || 0) + 1;
        return { url: p.file_url || "#", file_name: p.file_name, downloads: p.downloads || 0 };
      }
      if (c === "download-requests" && M === "POST") {
        const me = requireMe();
        if (p.owner_handle === me) throw new MockError(400, "own_project", "It's your own project.");
        if (p.download_permission !== "on_request") throw new MockError(400, "not_on_request", "This file isn't available on request.");
        const existing = s.downloadRequests.find((r) => r.project_id === b && r.requester === me && r.status !== "declined");
        if (existing) throw new MockError(409, "duplicate", "You already asked for this file.");
        const r = { id: id("dr"), project_id: b, requester: me, message: String(body?.message || "").slice(0, 500), status: "pending", created_at: new Date().toISOString() };
        s.downloadRequests.push(r);
        return { request: requestJson(r, "download") };
      }
      if (c === "buy-requests" && M === "POST") {
        const me = requireMe();
        if (p.owner_handle === me) throw new MockError(400, "own_project", "It's your own project.");
        if (!p.for_sale) throw new MockError(400, "not_for_sale", "This project isn't for sale.");
        const existing = s.buyRequests.find((r) => r.project_id === b && r.buyer === me && r.status === "new");
        if (existing) throw new MockError(409, "duplicate", "You already sent an offer for this project.");
        const r = {
          id: id("br"), project_id: b, buyer: me, offer: body?.offer ? Number(body.offer) : null, currency: p.currency || "USD",
          message: String(body?.message || "").slice(0, 1000), status: "new", created_at: new Date().toISOString(),
        };
        s.buyRequests.push(r);
        return { request: requestJson(r, "buy") };
      }

      if (!c && M === "PATCH") {
        if (p.owner_handle !== s.me) throw new MockError(403, "forbidden", "Not your project.");
        for (const k of ["download_permission", "visibility", "for_sale", "price", "currency", "title", "description", "category"]) if (body && k in body) p[k] = body[k];
        return { project: projectJson(p) };
      }
      if (!c && M === "DELETE") {
        s.projects = s.projects.filter((x) => x.id !== b);
        return { ok: true };
      }
      if (c === "feedback" && M === "GET") return { feedback: s.feedback.filter((f) => f.project_id === b).sort(byNew).map(feedbackJson) };
      if (c === "feedback" && M === "POST") {
        const me = requireMe();
        if (p.owner_handle === me) throw new MockError(403, "own_project", "You can't review your own project.");
        if (s.feedback.some((f) => f.project_id === b && f.reviewer_handle === me)) throw new MockError(409, "duplicate", "You already reviewed this project.");
        const f = { id: id("f"), project_id: b, reviewer_handle: me, marked_helpful: false, created_at: new Date().toISOString(), ...body };
        s.feedback.push(f);
        if (body?.vote === "up") p.upvotes++;
        else p.downvotes++;
        return { feedback: feedbackJson(f) };
      }
    }
    if (a === "feedback" && c === "helpful") {
      const f = s.feedback.find((x) => x.id === b);
      if (f && !f.marked_helpful) {
        f.marked_helpful = true;
        const reviewer = person(f.reviewer_handle);
        if (reviewer) reviewer.reviewer_score = (reviewer.reviewer_score || 0) + 1;
      }
      return { ok: true };
    }

    /* people (new) */
    if (a === "people" && !b) {
      const term = (q.get("q") || "").toLowerCase();
      const field = q.get("field");
      let list = s.people.filter((p) => p.onboarded && !p.banned && p.handle !== s.me);
      if (field) list = list.filter((p) => p.field === field);
      if (term)
        list = list.filter((p) =>
          [p.handle, p.identity_mode === "named" ? p.display_name : "", p.headline, p.company, p.field].join(" ").toLowerCase().includes(term),
        );
      return { people: list.map(publicPerson) };
    }
    if (a === "people" && b) {
      const p = person(b);
      if (!p) throw new MockError(404, "not_found", "No one with that handle.");
      const projects = s.projects.filter((x) => x.owner_handle === b && visibleToMe(x)).sort(byNew).map(projectJson);
      return { person: publicPerson(p), projects };
    }

    /* connections (new) */
    if (a === "connections" && !b && M === "GET") {
      const me = requireMe();
      const mine = s.connections.filter((x) => x.a === me || x.b === me);
      const other = (x: Json) => (x.a === me ? x.b : x.a);
      const pp = (h: string) => publicPerson(person(h)!);
      return {
        connections: mine.filter((x) => x.status === "connected").map((x) => pp(other(x))),
        incoming: mine.filter((x) => x.status === "pending" && x.from !== me).map((x) => pp(other(x))),
        outgoing: mine.filter((x) => x.status === "pending" && x.from === me).map((x) => pp(other(x))),
      };
    }
    if (a === "connections" && b) {
      const me = requireMe();
      const existing = connectionWith(b);
      if (c === "accept") {
        if (existing) existing.status = "connected";
      } else if (M === "DELETE") {
        s.connections = s.connections.filter((x) => x !== existing);
      } else if (M === "POST" && !existing) {
        s.connections.push({ a: me, b, status: "pending", from: me, created_at: new Date().toISOString() });
      }
      return { person: publicPerson(person(b)!) };
    }

    /* direct messages (new) */
    if (a === "conversations" && !b) {
      const me = requireMe();
      const byOther = new Map<string, Json>();
      for (const m of [...s.messages].sort(byNew)) {
        const other = m.from === me ? m.to : m.to === me ? m.from : null;
        if (other && !byOther.has(other)) byOther.set(other, m);
      }
      return {
        conversations: [...byOther.entries()].map(([h, m]) => ({
          person: publicPerson(person(h)!),
          last_message: { text: m.text, created_at: m.created_at, is_mine: m.from === me },
          unread: unreadFrom(h, me),
        })),
      };
    }
    if (a === "conversations" && b) {
      const me = requireMe();
      const other = person(b);
      if (!other) throw new MockError(404, "not_found", "No one with that handle.");
      if (M === "POST") {
        const text = String(body?.text || "").trim();
        if (!text) throw new MockError(400, "empty", "Write a message first.");
        const m = { id: id("m"), from: me, to: b, text, project_id: body?.project_id, created_at: new Date().toISOString() };
        s.messages.push(m);
        return { message: { ...m, is_mine: true } };
      }
      const thread = s.messages.filter((m) => (m.from === me && m.to === b) || (m.from === b && m.to === me));
      thread.forEach((m) => m.to === me && (m.read = true));
      return {
        person: publicPerson(other),
        messages: thread.sort((x, y) => +new Date(x.created_at) - +new Date(y.created_at)).map((m) => ({ ...m, is_mine: m.from === me })),
      };
    }

    /* rooms */
    if (a === "rooms" && !b && M === "GET") return { rooms: s.rooms };
    if (a === "rooms" && !b && M === "POST") {
      const r = { id: id("room-"), name: body?.name, topic: body?.topic, description: body?.description || "", message_count: 0, last_message_at: null, created_at: new Date().toISOString() };
      s.rooms.unshift(r);
      return { id: r.id };
    }
    if (a === "rooms" && b && !c) {
      const room = s.rooms.find((r) => r.id === b);
      if (!room) throw new MockError(404, "not_found", "Room not found.");
      return { room };
    }
    if (a === "rooms" && b && c === "messages") {
      if (M === "POST") {
        const me = requireMe();
        const m = { id: String(++s.seq), room_id: b, text: body?.text, author_handle: me, created_at: new Date().toISOString() };
        s.roomMessages.push(m);
        const room = s.rooms.find((r) => r.id === b);
        if (room) Object.assign(room, { message_count: (room.message_count || 0) + 1, last_message_at: m.created_at });
        return { message: { ...m, is_mine: true } };
      }
      const after = Number(q.get("after") || 0);
      return {
        messages: s.roomMessages
          .filter((m) => m.room_id === b && Number(m.id) > after)
          .map((m) => ({ ...m, is_mine: m.author_handle === s.me })),
      };
    }

    /* admin */
    if (a === "admin") {
      requireMe();
      if (PREVIEW) throw new MockError(403, "forbidden", "Staff only.");
      if (b === "stats") {
        return {
          stats: {
            accounts: s.people.length, projects: s.projects.length, feedback: s.feedback.length, messages: s.roomMessages.length,
            open_reports: s.reports.length, pro_users: s.people.filter((p) => p.subscription_status === "active").length,
          },
        };
      }
      if (b === "reports" && c && M === "POST") {
        const r = s.reports.find((x) => x.id === c);
        if (!r) throw new MockError(404, "not_found", "Report not found.");
        const { author } = reported(r);
        if (body?.action !== "dismiss") hide(r);
        if (body?.action === "hide_and_ban" && author) person(author)!.banned = true;
        s.reports = s.reports.filter((x) => x !== r);
        return { ok: true };
      }
      return {
        reports: [...s.reports].sort(byNew).map((r) => {
          const { text, author } = reported(r);
          return { ...r, preview: text ?? null, author_handle: author ?? null };
        }),
      };
    }

    throw new MockError(404, "not_found", `Sample mode has no data for ${M} /${parts.join("/")}`);
  }
}

function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(b);
  });
}

function byNew(x: Json, y: Json) {
  return +new Date(y.created_at) - +new Date(x.created_at);
}
