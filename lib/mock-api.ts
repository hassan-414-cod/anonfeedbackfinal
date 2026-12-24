/**
 * Sample-data mode for frontend work without the Express backend.
 *
 * Turned on by NEXT_PUBLIC_MOCK_API=1 (see .env.local). It answers the same paths as the
 * real API (see backend/API.md), plus the new ones the redesigned UI needs (documented in
 * docs/backend-requests.md). Data lives in memory and in localStorage, so it survives a reload.
 * The live site uses it too, starting logged out, until there is a backend
 * (SAMPLE_PREVIEW in lib/api.ts).
 */

import { generateHandle } from "./helpers";

type Json = Record<string, any>;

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
const SAMPLE_USER = "QuietOwl#2048";
/** The emailed sign-up code, in sample mode only. */
export const SAMPLE_CODE = "123456";
const now = Date.now();
const ago = (h: number) => new Date(now - h * 3600_000).toISOString();

/* ------------------------------------------------------------------ seed data */

function seed() {
  const people: Json[] = [
    { handle: "QuietOwl#2048", email: "you@example.com", identity_mode: "anonymous", display_name: "", field: "Business & Startups", headline: "Founder", company: "", bio: "Building things on the side. Here for honest takes.", builder_score: 12, reviewer_score: 7, subscription_status: "inactive", onboarded: true, created_at: ago(900) },
    { handle: "LunarFox#3391", identity_mode: "named", display_name: "Sara Malik", field: "Finance & Accounting", headline: "Financial Analyst", company: "Northbridge Capital", bio: "FP&A, valuation models, startup finance. Happy to review your numbers.", builder_score: 34, reviewer_score: 51, created_at: ago(2000), onboarded: true },
    { handle: "SilentCrafter#7710", identity_mode: "anonymous", display_name: "", field: "Logistics & Supply Chain", headline: "Operations Lead", company: "", bio: "Warehouse ops, last-mile delivery, route planning.", builder_score: 18, reviewer_score: 22, created_at: ago(1500), onboarded: true },
    { handle: "PixelGhost#5120", identity_mode: "named", display_name: "Daniel Okoye", field: "Design & Creative", headline: "Product Designer", company: "Freelance", bio: "UI/UX for fintech and health apps. Portfolio reviews welcome.", builder_score: 41, reviewer_score: 38, created_at: ago(3000), onboarded: true },
    { handle: "RogueSmith#8842", identity_mode: "anonymous", display_name: "", field: "Marketing & Sales", headline: "Growth Marketer", company: "", bio: "Paid ads, funnels, landing pages that convert.", builder_score: 9, reviewer_score: 30, created_at: ago(800), onboarded: true },
    { handle: "CosmicCoder#1203", identity_mode: "named", display_name: "Ayesha Khan", field: "Software Development", headline: "Full-stack Engineer", company: "Tecnova", bio: "React, Node, Postgres. I'll read your code.", builder_score: 56, reviewer_score: 44, created_at: ago(4000), onboarded: true },
    { handle: "VelvetWizard#6634", identity_mode: "anonymous", display_name: "", field: "Data & AI", headline: "ML Engineer", company: "", bio: "Forecasting and recommender systems.", builder_score: 27, reviewer_score: 15, created_at: ago(1200), onboarded: true },
  ];

  const P = (o: Json) => ({
    type: "link", download_permission: "view_only", upvotes: 0, downvotes: 0, feedback_count: 0,
    visibility: "public", for_sale: false, price: null, currency: "USD", ...o,
  });

  const projects: Json[] = [
    P({ id: "p1", owner_handle: "LunarFox#3391", title: "3-statement model for a SaaS startup", category: "Finance & Accounting", type: "doc", description: "Revenue build, P&L, balance sheet and cash flow linked. Are my churn and CAC assumptions realistic?", file_name: "saas-model.xlsx", file_size: 284000, download_permission: "download_allowed", upvotes: 24, downvotes: 2, feedback_count: 3, created_at: ago(5), for_sale: true, price: 49, currency: "USD" }),
    P({ id: "p2", owner_handle: "SilentCrafter#7710", title: "Same-day delivery routing plan for a mid-size city", category: "Logistics & Supply Chain", type: "doc", description: "Zone-based routing with 3 hubs. Looking for feedback on hub placement and driver shift design.", file_name: "routing-plan.pdf", file_size: 1840000, upvotes: 15, downvotes: 1, feedback_count: 2, created_at: ago(20) }),
    P({ id: "p3", owner_handle: "PixelGhost#5120", title: "Banking app onboarding redesign", category: "Design & Creative", type: "image", description: "Cut onboarding from 9 screens to 4. Does the identity check step still feel trustworthy?", upvotes: 31, downvotes: 3, feedback_count: 4, created_at: ago(30), for_sale: true, price: 120, currency: "USD", download_permission: "off" }),
    P({ id: "p4", owner_handle: "RogueSmith#8842", title: "Launch campaign for a local coffee brand", category: "Marketing & Sales", type: "doc", description: "Instagram + WhatsApp launch plan, budget split and content calendar. Is the budget split smart?", upvotes: 11, downvotes: 0, feedback_count: 1, created_at: ago(44) }),
    P({ id: "p5", owner_handle: "CosmicCoder#1203", title: "Open-source invoice generator", category: "Software Development", type: "link", link_or_file_url: "https://example.com", description: "Next.js + Postgres invoicing tool for freelancers. Roast my architecture and the onboarding flow.", upvotes: 40, downvotes: 4, feedback_count: 2, created_at: ago(60) }),
    P({ id: "p6", owner_handle: "VelvetWizard#6634", title: "Demand forecasting for a grocery chain", category: "Data & AI", type: "code", code_snippet: "model = Prophet(weekly_seasonality=True)\nmodel.add_country_holidays('PK')\nmodel.fit(sales_df)", description: "Prophet vs. gradient boosting on 2 years of sales. Which would you trust in production?", upvotes: 19, downvotes: 2, feedback_count: 1, created_at: ago(70) }),
    P({ id: "p7", owner_handle: "QuietOwl#2048", title: "Subscription box for home bakers", category: "Business & Startups", type: "doc", description: "Business idea + unit economics. Would you pay for this? What would make it a no-brainer?", file_name: "pitch.pdf", file_size: 960000, upvotes: 8, downvotes: 1, feedback_count: 2, created_at: ago(90), for_sale: false }),
    P({ id: "p8", owner_handle: "QuietOwl#2048", title: "Pricing page draft (private)", category: "Business & Startups", type: "link", link_or_file_url: "https://example.com/pricing", description: "Not ready yet. Only I can see this.", visibility: "private", created_at: ago(3) }),
  ];

  const F = (o: Json) => ({ marked_helpful: false, whats_good: "", whats_improvable: "", suggested_next_step: "", ...o });
  const feedback: Json[] = [
    F({ id: "f1", project_id: "p1", reviewer_handle: "CosmicCoder#1203", vote: "up", whats_good: "Clean structure, assumptions tab is easy to follow.", whats_improvable: "Churn at 1% monthly is optimistic for SMB SaaS.", suggested_next_step: "Add a sensitivity table for churn and CAC.", marked_helpful: true, created_at: ago(4) }),
    F({ id: "f2", project_id: "p1", reviewer_handle: "RogueSmith#8842", vote: "up", whats_good: "CAC payback is clearly shown.", whats_improvable: "Paid CAC will rise as you scale; model that.", created_at: ago(3) }),
    F({ id: "f3", project_id: "p1", reviewer_handle: "QuietOwl#2048", vote: "up", whats_good: "Would buy this template.", created_at: ago(2) }),
    F({ id: "f4", project_id: "p7", reviewer_handle: "LunarFox#3391", vote: "up", whats_good: "Clear niche.", whats_improvable: "Shipping cost per box eats most of the margin.", suggested_next_step: "Try a local pickup option first.", created_at: ago(80) }),
    F({ id: "f5", project_id: "p7", reviewer_handle: "SilentCrafter#7710", vote: "down", whats_improvable: "Perishables + subscription = high spoilage risk.", created_at: ago(70) }),
    F({ id: "f6", project_id: "p3", reviewer_handle: "QuietOwl#2048", vote: "up", whats_good: "Much faster flow.", created_at: ago(25) }),
  ];

  const connections: Json[] = [
    { a: "QuietOwl#2048", b: "LunarFox#3391", status: "connected", from: "QuietOwl#2048", created_at: ago(300) },
    { a: "QuietOwl#2048", b: "CosmicCoder#1203", status: "connected", from: "CosmicCoder#1203", created_at: ago(200) },
    { a: "QuietOwl#2048", b: "SilentCrafter#7710", status: "pending", from: "SilentCrafter#7710", created_at: ago(6) },
  ];

  const messages: Json[] = [
    { id: "m1", from: "LunarFox#3391", to: "QuietOwl#2048", text: "Saw your baking box idea. I modelled something similar last year, happy to share.", created_at: ago(30) },
    { id: "m2", from: "QuietOwl#2048", to: "LunarFox#3391", text: "That would be amazing, thank you!", created_at: ago(29) },
    { id: "m3", from: "LunarFox#3391", to: "QuietOwl#2048", text: "Sending the template over. Look at the spoilage line first.", created_at: ago(28) },
    { id: "m4", from: "CosmicCoder#1203", to: "QuietOwl#2048", text: "Hey, is the pricing page you mentioned live yet?", created_at: ago(2) },
  ];

  const rooms: Json[] = [
    { id: "general", name: "General Chat", topic: "General Chat", description: "Anything goes.", message_count: 2, last_message_at: ago(1), created_at: ago(5000) },
    { id: "startup-ideas", name: "Startup Ideas Validation", topic: "Startup Ideas", description: "Pitch it and get real reactions.", message_count: 1, last_message_at: ago(3), created_at: ago(5000) },
    { id: "design-roast", name: "Design Roast", topic: "Design Feedback", description: "Honest takes on UI, UX and visuals.", message_count: 0, last_message_at: null, created_at: ago(5000) },
    { id: "code-review", name: "Code Review & Architecture", topic: "Code Review", description: "Paste a snippet, get it picked apart.", message_count: 0, last_message_at: null, created_at: ago(5000) },
  ];
  const roomMessages: Json[] = [
    { id: "1", room_id: "general", text: "Anyone here from logistics? Need a sanity check on a warehouse layout.", author_handle: "RogueSmith#8842", created_at: ago(2) },
    { id: "2", room_id: "general", text: "Yes, DM me.", author_handle: "SilentCrafter#7710", created_at: ago(1) },
    { id: "3", room_id: "startup-ideas", text: "Would you pay for a tool that turns meeting notes into tasks?", author_handle: "VelvetWizard#6634", created_at: ago(3) },
  ];

  // Downloads on request + buyer interest (new).
  const p2 = projects.find((p) => p.id === "p2")!;
  p2.download_permission = "on_request";
  const p7 = projects.find((p) => p.id === "p7")!;
  Object.assign(p7, { download_permission: "on_request", for_sale: true, price: 25, currency: "USD" });
  projects.forEach((p, i) => {
    p.views = p.upvotes * 9 + 14 + i * 3;
    p.downloads = p.download_permission === "download_allowed" ? Math.round(p.upvotes * 1.5) : 0;
  });
  p7.downloads = 3;

  const downloadRequests: Json[] = [
    { id: "dr1", project_id: "p7", requester: "LunarFox#3391", message: "Would love to compare this with a model I built last year.", status: "pending", created_at: ago(5) },
    { id: "dr2", project_id: "p7", requester: "RogueSmith#8842", message: "", status: "approved", created_at: ago(40) },
  ];
  const buyRequests: Json[] = [
    { id: "br1", project_id: "p7", buyer: "RogueSmith#8842", offer: 20, currency: "USD", message: "I run a small bakery supply shop. Can you include the supplier list?", status: "new", created_at: ago(8) },
  ];

  return {
    me: (PREVIEW ? null : SAMPLE_USER) as string | null,
    people, projects, feedback, connections, messages, rooms, roomMessages, downloadRequests, buyRequests,
    pendingSignups: [] as Json[],
    seq: 100,
  };
}

type State = ReturnType<typeof seed>;
let state: State | null = null;

function db(): State {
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
    user: { uid: p.handle, email: p.email || "you@example.com", role: "user" },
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
    owner: owner ? publicPerson(owner) : { handle: p.owner_handle, anonymous_handle: p.owner_handle },
    file_url: p.file_name && (p.download_permission !== "off" || isOwner) ? p.file_url || "#" : undefined,
    liked_by_me: false,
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
      s.me = fresh;
      return meJson();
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
    if (a === "reports") return { ok: true };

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
        upvotes: 0, downvotes: 0, feedback_count: 0, views: 0, downloads: 0, created_at: new Date().toISOString(),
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
        p.feedback_count++;
        if (body?.vote === "up") p.upvotes++;
        else p.downvotes++;
        return { feedback: feedbackJson(f) };
      }
    }
    if (a === "feedback" && c === "helpful") {
      const f = s.feedback.find((x) => x.id === b);
      if (f) f.marked_helpful = true;
      return { ok: true };
    }

    /* people (new) */
    if (a === "people" && !b) {
      const term = (q.get("q") || "").toLowerCase();
      const field = q.get("field");
      let list = s.people.filter((p) => p.onboarded && p.handle !== s.me);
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
          unread: m.from !== me && !m.read ? 1 : 0,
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
    if (a === "admin") return { reports: [], users: s.people.length, projects: s.projects.length, feedback: s.feedback.length, open_reports: 0 };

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
