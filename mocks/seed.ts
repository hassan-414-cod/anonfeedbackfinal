/** The sample people, projects, messages… that mocks/api.ts starts with. */

/** Sample records are loose on purpose: mocks/api.ts turns them into the types in types/index.ts. */
export type Json = Record<string, any>;

export const SAMPLE_USER = "QuietOwl#2048";

const ago = (hours: number) => new Date(Date.now() - hours * 3600_000).toISOString();

export function createSampleData(me: string | null) {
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
    type: "link", download_permission: "view_only", upvotes: 0, downvotes: 0,
    visibility: "public", for_sale: false, price: null, currency: "USD", ...o,
  });

  const projects: Json[] = [
    P({ id: "p1", owner_handle: "LunarFox#3391", title: "3-statement model for a SaaS startup", category: "Finance & Accounting", type: "doc", description: "Revenue build, P&L, balance sheet and cash flow linked. Are my churn and CAC assumptions realistic?", file_name: "saas-model.xlsx", file_size: 284000, download_permission: "download_allowed", upvotes: 24, downvotes: 2, created_at: ago(5), for_sale: true, price: 49, currency: "USD" }),
    P({ id: "p2", owner_handle: "SilentCrafter#7710", title: "Same-day delivery routing plan for a mid-size city", category: "Logistics & Supply Chain", type: "doc", description: "Zone-based routing with 3 hubs. Looking for feedback on hub placement and driver shift design.", file_name: "routing-plan.pdf", file_size: 1840000, upvotes: 15, downvotes: 1, created_at: ago(20) }),
    P({ id: "p3", owner_handle: "PixelGhost#5120", title: "Banking app onboarding redesign", category: "Design & Creative", type: "image", description: "Cut onboarding from 9 screens to 4. Does the identity check step still feel trustworthy?", upvotes: 31, downvotes: 3, created_at: ago(30), for_sale: true, price: 120, currency: "USD", download_permission: "off" }),
    P({ id: "p4", owner_handle: "RogueSmith#8842", title: "Launch campaign for a local coffee brand", category: "Marketing & Sales", type: "doc", description: "Instagram + WhatsApp launch plan, budget split and content calendar. Is the budget split smart?", upvotes: 11, downvotes: 0, created_at: ago(44) }),
    P({ id: "p5", owner_handle: "CosmicCoder#1203", title: "Open-source invoice generator", category: "Software Development", type: "link", link_or_file_url: "https://example.com", description: "Next.js + Postgres invoicing tool for freelancers. Roast my architecture and the onboarding flow.", upvotes: 40, downvotes: 4, created_at: ago(60) }),
    P({ id: "p6", owner_handle: "VelvetWizard#6634", title: "Demand forecasting for a grocery chain", category: "Data & AI", type: "code", code_snippet: "model = Prophet(weekly_seasonality=True)\nmodel.add_country_holidays('PK')\nmodel.fit(sales_df)", description: "Prophet vs. gradient boosting on 2 years of sales. Which would you trust in production?", upvotes: 19, downvotes: 2, created_at: ago(70) }),
    P({ id: "p7", owner_handle: "QuietOwl#2048", title: "Subscription box for home bakers", category: "Business & Startups", type: "doc", description: "Business idea + unit economics. Would you pay for this? What would make it a no-brainer?", file_name: "pitch.pdf", file_size: 960000, upvotes: 8, downvotes: 1, created_at: ago(90), for_sale: false }),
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
    F({ id: "f7", project_id: "p2", reviewer_handle: "VelvetWizard#6634", vote: "up", whats_good: "Three hubs is the right call for that density.", whats_improvable: "Hub 2 sits behind the evening traffic. Test it with real travel times.", created_at: ago(15) }),
    F({ id: "f8", project_id: "p2", reviewer_handle: "LunarFox#3391", vote: "down", whats_improvable: "Driver shifts overlap by two hours, which is where most of the cost sits.", suggested_next_step: "Split the late shift and compare the cost per parcel.", created_at: ago(12) }),
    F({ id: "f9", project_id: "p3", reviewer_handle: "RogueSmith#8842", vote: "up", whats_good: "The progress bar makes four steps feel like two.", created_at: ago(22) }),
    F({ id: "f10", project_id: "p3", reviewer_handle: "LunarFox#3391", vote: "up", whats_good: "Clear copy on every screen.", whats_improvable: "Say why you need the ID photo before asking for it.", marked_helpful: true, created_at: ago(18) }),
    F({ id: "f11", project_id: "p4", reviewer_handle: "PixelGhost#5120", vote: "up", whats_good: "The WhatsApp part is a smart, cheap channel.", whats_improvable: "Too much of the budget goes to week one.", created_at: ago(40) }),
    F({ id: "f12", project_id: "p5", reviewer_handle: "SilentCrafter#7710", vote: "up", whats_good: "I had my first invoice out in two minutes.", created_at: ago(50) }),
    F({ id: "f13", project_id: "p5", reviewer_handle: "PixelGhost#5120", vote: "down", whats_improvable: "Onboarding asks for tax details before showing any value.", suggested_next_step: "Let people try a sample invoice first.", created_at: ago(45) }),
    F({ id: "f14", project_id: "p6", reviewer_handle: "CosmicCoder#1203", vote: "up", whats_good: "Readable, and the holiday calendar is a nice touch.", whats_improvable: "Add a backtest. Two years is short for yearly seasonality.", created_at: ago(65) }),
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

  // Downloads on request and buyers.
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
    { id: "dr3", project_id: "p2", requester: SAMPLE_USER, message: "Planning something similar for my own deliveries.", status: "approved", created_at: ago(10) },
  ];
  const buyRequests: Json[] = [
    { id: "br1", project_id: "p7", buyer: "RogueSmith#8842", offer: 20, currency: "USD", message: "I run a small bakery supply shop. Can you include the supplier list?", status: "new", created_at: ago(8) },
    { id: "br2", project_id: "p3", buyer: SAMPLE_USER, offer: 90, currency: "USD", message: "Could you include the source files?", status: "new", created_at: ago(9) },
  ];

  return {
    me,
    people, projects, feedback, connections, messages, rooms, roomMessages, downloadRequests, buyRequests,
    pendingSignups: [] as Json[],
    reports: [
      { id: "rp1", target_type: "message", target_id: "3", project_id: null, reason: "Spam", created_at: ago(2) },
      { id: "rp2", target_type: "feedback", target_id: "f8", project_id: "p2", reason: "Irrelevant", created_at: ago(7) },
    ] as Json[],
    seq: 100,
  };
}

export type SampleData = ReturnType<typeof createSampleData>;
