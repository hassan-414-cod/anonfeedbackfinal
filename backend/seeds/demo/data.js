// Content for the demo seed (seeds/02_demo_data.js). Edit freely, then `npm run seed:demo-reset`.

// All demo accounts use this password. Local demo data only: the seed refuses to run elsewhere.
const DEMO_PASSWORD = "Demo@12345";

// [email name, handle, plan, role]. Emails are <name>@demo.test. Profiles are in PROFILES below.
const USERS = [
  ["demo", "NeonFox#1001", "inactive", "user"],
  ["admin", "StaticOwl#1002", "active", "admin"],
  ["moderator", "VelvetCritic#1003", "inactive", "moderator"],
  ["sara", "LunarMaker#2041", "active", "user"],
  ["bilal", "CyberSmith#3187", "inactive", "user"],
  ["hina", "PixelWizard#4420", "inactive", "user"],
  ["omar", "ShadowCoder#5093", "active", "user"],
  ["ayesha", "CosmicCrafter#6128", "inactive", "user"],
  ["zain", "RogueHacker#7356", "inactive", "user"],
  ["mina", "HoloDesigner#8214", "active", "user"],
  ["farhan", "QuantumGhost#1967", "inactive", "user"],
  ["noor", "SilentPhantom#2750", "inactive", "user"],
  ["usman", "AstroBuilder#3609", "inactive", "user"],
  ["leena", "RetroNinja#4876", "inactive", "user"],
  ["danish", "HollowCreator#5532", "inactive", "user"],
  ["iqra", "CryptoOwl#6684", "inactive", "user"],
  ["hamza", "NeonCritic#7045", "inactive", "user"],
  ["maria", "PixelFox#9318", "inactive", "user"],
];

// email name: [name, field, designation, company, bio]
const PROFILES = {
  demo: ["Demo User", "Business & Startups", "Founder", null, "Building things on the side. Here for honest takes."],
  admin: ["Site Admin", "Technology & IT", "Platform admin", null, "Keeping the place clean."],
  moderator: ["Site Moderator", "Media & Content", "Community moderator", null, "Report it and I will look."],
  sara: ["Sara Malik", "Finance & Accounting", "Financial Analyst", "Northbridge Capital", "FP&A and startup finance. Happy to review your numbers."],
  bilal: ["Bilal Khan", "Logistics & Supply Chain", "Operations Lead", null, "Warehouse operations, last-mile delivery and route planning."],
  hina: ["Hina Raza", "Design & Creative", "Product Designer", "Freelance", "UI and UX for fintech and health apps."],
  omar: ["Omar Siddiqui", "Software Development", "Full-stack Engineer", "Tecnova", "React, Node and Postgres. I will read your code."],
  ayesha: ["Ayesha Tariq", "Marketing & Sales", "Growth Marketer", null, "Paid ads, funnels and landing pages that convert."],
  zain: ["Zain Abbas", "Data & AI", "ML Engineer", null, "Forecasting and recommender systems."],
  mina: ["Mina Farooq", "Healthcare", "Clinic Manager", "CityCare", "Patient flow and scheduling."],
  farhan: ["Farhan Sheikh", "Engineering", "Civil Engineer", null, "Site planning and cost estimates."],
  noor: ["Noor Ahmed", "Education", "Lecturer", "Metro College", "Course design and assessment."],
  usman: ["Usman Qureshi", "Real Estate", "Property Consultant", null, "Rental yields and small developments."],
  leena: ["Leena Shah", "Legal", "Corporate Lawyer", "Shah & Partners", "Contracts, privacy and founder agreements."],
  danish: ["Danish Mirza", "Research & Science", "PhD Student", null, "Experiment design and statistics."],
  iqra: ["Iqra Javed", "Media & Content", "Writer", null, "Scripts, newsletters and editing."],
  hamza: ["Hamza Ali", "Business & Startups", "Product Manager", "Loop Labs", "Pricing, discovery and roadmaps."],
  maria: ["Maria Joseph", "Technology & IT", "IT Support Lead", null, "Help desks and internal tools."],
};

// title (prefix): [price or null for "on request", currency]
const FOR_SALE = {
  "3-statement model": [49, "USD"],
  "MINTO fintech": [120, "USD"],
  "Deskly support": [300, "USD"],
  "Night Shift": [8000, "PKR"],
  "Warehouse layout": [null, "USD"],
  "Lease agreement": [35, "GBP"],
  "PocketLedger": [900, "USD"],
  "Cost estimate": [15000, "PKR"],
};

// Projects only their owner (the demo user) can see.
const PRIVATE_TITLES = ["Pricing page draft"];

// [from, to, status]: who asked, whom, and whether it was accepted.
const CONNECTIONS = [
  ["demo", "sara", "accepted"], ["omar", "demo", "accepted"], ["demo", "hina", "accepted"],
  ["bilal", "demo", "pending"], ["leena", "demo", "pending"], ["demo", "zain", "pending"],
  ["sara", "omar", "accepted"], ["sara", "hamza", "accepted"], ["hina", "ayesha", "accepted"],
  ["omar", "zain", "accepted"], ["mina", "noor", "accepted"], ["usman", "farhan", "accepted"],
  ["iqra", "ayesha", "accepted"], ["danish", "noor", "pending"], ["maria", "omar", "accepted"],
];

// Direct message threads, oldest first: [from, to, [[sender, text, read]]]
const THREADS = [
  ["demo", "sara", [
    ["sara", "Saw your subscription idea. I modelled something similar last year, happy to share.", true],
    ["demo", "That would be amazing, thank you!", true],
    ["sara", "Look at the spoilage line first, it decides everything.", false],
  ]],
  ["demo", "omar", [
    ["omar", "Hey, is the pricing page you mentioned live yet?", false],
  ]],
  ["demo", "hina", [
    ["demo", "Could you look at my onboarding screens this week?", true],
    ["hina", "Sure, send them over on Thursday.", true],
  ]],
  ["sara", "hamza", [
    ["hamza", "Is your SaaS model still for sale?", true],
    ["sara", "Yes, it includes the assumptions tab.", true],
  ]],
];

const link = (category, title, description) => ({ type: "link", category, title, description });
const image = (category, asset, title, description) => ({ type: "image", category, asset, title, description });
const video = (category, asset, title, description) => ({ type: "video", category, asset, title, description });
const code = (category, title, description, snippet) => ({ type: "code", category, title, description, snippet });
const doc = (category, title, description, lines) => ({ type: "doc", category, title, description, lines });

const PROJECTS = [
  /* Web App */
  image("Technology & IT", "taskorbit.jpg", "TaskOrbit: sprint board for tiny teams", "A board that hides everything except this week. Is the overview readable at a glance, or too much?"),
  image("Data & AI", "shopsight.jpg", "ShopSight analytics dashboard", "Analytics for small online stores. Tell me which of these numbers you would actually act on."),
  image("Healthcare", "queueless.jpg", "QueueLess: clinic token system", "Patients get a token on their phone instead of waiting in the room. Roast the staff dashboard."),
  link("Finance & Accounting", "SplitWise-but-for-roommates", "Shared bills without the awkward reminders. Try adding an expense and tell me where you got stuck."),
  link("Technology & IT", "ReadLater with a deadline", "Saved articles disappear after 7 days. Is that motivating or just annoying?"),

  /* Mobile App */
  image("Healthcare", "fitpulse.jpg", "FitPulse workout streaks", "Streak-based workout tracker. Does the home screen make you want to come back tomorrow?"),
  image("Finance & Accounting", "pocketledger.jpg", "PocketLedger expense tracker", "Log an expense in two taps. I'm unsure about the colour contrast on the cards."),
  image("Technology & IT", "plantpal.jpg", "PlantPal watering reminders", "Reminds you before your plants give up. Is the thirsty-plant warning clear enough?"),
  image("Design & Creative", "onboarding.jpg", "Hush: onboarding flow", "Four-step onboarding for a breathing app. Which step would make you quit?"),
  link("Logistics & Supply Chain", "BusBuddy live arrivals", "Crowd-sourced bus arrival times. Looking for feedback on the store listing before launch."),

  /* AI Agent */
  link("Data & AI", "InboxButler email triage agent", "Reads your inbox and drafts replies. Would you trust it with send access? Why not?"),
  code("Data & AI", "Tool-calling loop for a research agent", "My agent sometimes loops forever. How would you structure the stop condition?", `async function runAgent(task, tools) {
  const history = [{ role: "user", content: task }];
  while (true) {
    const reply = await model(history, tools);
    history.push(reply);
    if (!reply.toolCall) return reply.content;
    const result = await tools[reply.toolCall.name](reply.toolCall.args);
    history.push({ role: "tool", content: JSON.stringify(result) });
  }
}`),
  doc("Data & AI", "Support agent: handoff rules", "When should the bot give up and call a human? Review the rules before we ship them.", [
    "Support agent handoff rules (draft 2)",
    "",
    "1. Hand off when the customer asks for a human.",
    "2. Hand off after two failed answers on the same question.",
    "3. Refunds above 50 USD always need a person.",
    "4. Anger or legal wording: hand off immediately.",
    "",
    "Open question: should the bot say why it is handing off?",
  ]),
  link("Data & AI", "MeetingGhost note taker", "Joins calls and writes action items. The pricing page is the part I need roasted."),

  /* Website */
  image("Marketing & Sales", "bakery.jpg", "Crumb & Co. bakery landing page", "Landing page for a local bakery. Would you order from this? What is missing above the fold?"),
  image("Design & Creative", "studio.jpg", "North Studio portfolio", "Minimal agency site. Too quiet, or confident? Be honest about the hero."),
  image("Software Development", "devfolio.jpg", "Developer portfolio v4", "Fourth redesign. I want clients, not compliments."),
  image("Education", "synthwave.jpg", "Chordly lesson site", "Guitar practice for beginners. Does the headline explain what you get?"),
  link("Technology & IT", "A wedding site that is actually useful", "RSVP, directions and gift list on one page. Test it on a phone and tell me what breaks."),

  /* Software */
  link("Software Development", "ClipStash clipboard manager", "Searchable clipboard history for Windows. What would stop you installing it?"),
  image("Technology & IT", "admin-ui.jpg", "Deskly support inbox", "Desktop help-desk tool. Is the waiting count enough to prioritise, or do you need more?"),
  doc("Software Development", "Offline-first sync design note", "How we resolve conflicts between laptop and phone. Poke holes in it.", [
    "Offline-first sync: conflict handling",
    "",
    "Every record keeps a version counter per device.",
    "Text fields merge line by line.",
    "Numbers: last writer wins, with an undo entry.",
    "Deleted records stay as tombstones for 30 days.",
    "",
    "Concern: clock drift on old Android phones.",
  ]),
  code("Software Development", "Batch file renamer core", "Works, but the dry-run logic feels bolted on. Suggestions?", `from pathlib import Path

def rename(folder: str, pattern: str, replacement: str, dry_run=True):
    for path in Path(folder).iterdir():
        if pattern not in path.name:
            continue
        target = path.with_name(path.name.replace(pattern, replacement))
        print(f"{path.name} -> {target.name}")
        if not dry_run:
            path.rename(target)`),

  /* Design */
  image("Design & Creative", "fintech-brand.jpg", "MINTO fintech brand direction", "Third exploration for a money app brand. Trustworthy, or just another teal startup?"),
  image("Media & Content", "festival.jpg", "Night Shift festival poster", "Poster for an indie music night. Can you read the date from across the street?"),
  image("Marketing & Sales", "coffee-pack.jpg", "KAAVA coffee packaging", "Packaging concept for single-origin beans. Would it stand out on a shelf?"),
  doc("Design & Creative", "Design tokens naming proposal", "Naming colours and spacing for a small team. Is this overkill?", [
    "Design tokens: naming proposal",
    "",
    "Format: category.role.state",
    "Examples: color.text.muted, color.action.hover",
    "Spacing follows a 4px scale: space.1 to space.12",
    "",
    "No raw hex values allowed in components.",
  ]),
  link("Design & Creative", "Accessible chart palette", "Eight colours that survive colour blindness. Check it on your screen and report problems."),

  /* Code */
  code("Software Development", "Rate limiter in 20 lines", "Fixed-window limiter for a small API. Where does it fall over?", `const hits = new Map();

export function rateLimit(key, max, windowMs) {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= max;
}`),
  code("Software Development", "React hook for debounced search", "Is there a cleaner way to cancel the stale request?", `export function useSearch(query: string) {
  const [results, setResults] = useState<Item[]>([]);
  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      const res = await fetch("/search?q=" + query, { signal: ctrl.signal });
      setResults(await res.json());
    }, 300);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [query]);
  return results;
}`),
  code("Data & AI", "SQL: top sellers per region", "This query takes 4 seconds on 2M rows. Better approach or just an index?", `SELECT region, product_id, total
FROM (
  SELECT region, product_id, SUM(amount) AS total,
         ROW_NUMBER() OVER (PARTITION BY region ORDER BY SUM(amount) DESC) AS rn
  FROM sales
  WHERE sold_at >= now() - interval '30 days'
  GROUP BY region, product_id
) ranked
WHERE rn <= 5;`),
  code("Software Development", "Go worker pool", "First time writing Go concurrency. Did I leak a goroutine?", `func Process(jobs []Job, workers int) []Result {
    in := make(chan Job)
    out := make(chan Result, len(jobs))
    var wg sync.WaitGroup
    for i := 0; i < workers; i++ {
        wg.Add(1)
        go func() {
            defer wg.Done()
            for j := range in { out <- j.Run() }
        }()
    }
    for _, j := range jobs { in <- j }
    close(in)
    wg.Wait()
    close(out)
    return collect(out)
}`),

  /* Video */
  video("Education", "demo-timer.webm", "FocusFlow walkthrough", "Short walkthrough of a pomodoro timer. Too fast, too slow, or fine?"),
  video("Media & Content", "demo-reel.webm", "Logo animation test", "Testing motion for a logo reveal. Does the easing feel natural?"),
  video("Logistics & Supply Chain", "demo-app.webm", "RideSplit product demo", "Demo clip for our ride sharing app. Did you understand the product by the end?"),
  link("Education", "My first explainer on how DNS works", "Seven minute explainer. Tell me the exact minute you got bored."),

  /* Business Idea */
  image("Business & Startups", "pitch.jpg", "TiffinLoop: home food subscription", "Home cooks sell weekly lunch plans to offices. What kills this business first?"),
  doc("Business & Startups", "Rent-a-tool for neighbourhoods", "One page pitch for lending drills and ladders nearby. Would you pay for it?", [
    "ToolShed: borrow instead of buy",
    "",
    "Problem: a drill is used for minutes in its whole life.",
    "Idea: neighbours list tools, others rent by the day.",
    "Revenue: 15 percent per rental plus optional damage cover.",
    "First test: one apartment block, 40 flats.",
    "",
    "Biggest risk: trust and broken tools.",
  ]),
  link("Business & Startups", "Paid newsletter for local jobs", "Curated jobs in one city, 3 USD a month. Convince me it won't work."),
  doc("Education", "Exam prep buddy matching", "Match students preparing for the same exam. Looking for holes in the plan.", [
    "StudyPair: accountability partners",
    "",
    "Students pick an exam and daily study hours.",
    "We match two people with the same schedule.",
    "Free to match, paid mock tests later.",
    "",
    "Unknown: do pairs survive past week two?",
  ]),

  /* More fields */
  doc("Finance & Accounting", "3-statement model for a SaaS startup", "Revenue build, P&L, balance sheet and cash flow linked. Are my churn assumptions realistic?", [
    "SaaS 3-statement model",
    "",
    "Monthly churn assumed: 2 percent",
    "Customer acquisition cost: 180 USD",
    "Break-even in month 19",
  ]),
  doc("Logistics & Supply Chain", "Warehouse layout for 2,000 daily orders", "Where would your pickers lose the most time with this layout?", [
    "Warehouse layout plan",
    "",
    "Fast movers within 20 metres of packing.",
    "Two one-way aisles, one return lane.",
    "Receiving and dispatch on opposite walls.",
  ]),
  doc("Engineering", "Cost estimate: two-storey clinic", "Rough estimate before we tender. What did I forget?", [
    "Two-storey clinic: cost estimate",
    "",
    "Structure 42 percent",
    "Services 28 percent",
    "Finishes 18 percent",
    "Contingency 7 percent",
  ]),
  doc("Healthcare", "Reducing no-shows with SMS reminders", "A small pilot plan for one clinic. Is the measurement sound?", [
    "No-show reduction pilot",
    "",
    "Reminder 48 hours and 3 hours before.",
    "Compare against the previous eight weeks.",
    "Success: no-shows down by a quarter.",
  ]),
  doc("Real Estate", "Rental yield sheet for a studio block", "Would you buy at these numbers?", [
    "Studio block: rental yield",
    "",
    "12 units, 90 percent occupancy",
    "Gross yield 8.4 percent",
    "Net after costs 5.9 percent",
  ]),
  doc("Legal", "Lease agreement checklist for small shops", "Plain-language checklist for tenants. What is missing?", [
    "Shop lease checklist",
    "",
    "Notice period and renewal terms",
    "Who pays for repairs",
    "Rent increase formula",
    "Deposit return conditions",
  ]),
  doc("Research & Science", "Survey design: study habits and sleep", "Looking for bias in my questions before I send it out.", [
    "Study habits and sleep survey",
    "",
    "Sample: 200 undergraduate students",
    "Two weeks of self-reported sleep",
    "Open question: how to verify reports?",
  ]),
  doc("Engineering", "Rainwater harvesting for a school roof", "Is the tank size sensible for the rainfall?", [
    "Rainwater harvesting",
    "",
    "Roof area 600 square metres",
    "Annual rainfall 400 mm",
    "Proposed tank 40 cubic metres",
  ]),
  link("Real Estate", "Roommate-friendly listing site", "Rental listings that show house rules up front. Does the search make sense?"),
  link("Legal", "Plain English privacy policy generator", "Answer eight questions, get a policy. Would you trust it?"),
  link("Research & Science", "Open dataset of local air quality", "Six months of sensor readings. What would make this citable?"),
  link("Healthcare", "Medication reminder for grandparents", "Large buttons, one task per screen. Try it as if you were 75."),
  link("Business & Startups", "Pricing page draft", "Only I can see this one."),

  /* Other */
  link("Media & Content", "Podcast: honest founder stories", "Episode zero is up. Audio quality and pacing feedback wanted."),
  doc("Media & Content", "Short story: The Last Operator", "Opening page of a sci-fi story. Would you turn the page?", [
    "The Last Operator",
    "",
    "The switchboard had been dead for forty years",
    "when line seven began to ring.",
    "Nadia stared at it for three full rings",
    "before she remembered that nobody else",
    "was left in the building to answer.",
  ]),
  image("Media & Content", "synthwave.jpg", "Bedroom studio album art", "Cover for a first lo-fi album. Would you click play on this?"),
  link("Other", "A recipe box without ads", "Just recipes, no life stories. What feature would make you switch?"),
];

const GOOD = [
  "The idea is clear within the first few seconds, which is rare.",
  "Strong visual hierarchy, my eyes went exactly where you wanted.",
  "I like how little it asks from a new user before showing value.",
  "The naming and tone feel consistent all the way through.",
  "Solves a real annoyance I have had myself more than once.",
  "Clean and focused, you resisted adding unnecessary features.",
  "The colour choices give it a personality of its own.",
  "Easy to follow even without any explanation from you.",
];
const IMPROVE = [
  "The main call to action competes with everything around it.",
  "Small grey text is hard to read, especially on a phone screen.",
  "I could not tell who this is for until quite far in.",
  "Empty and error states need attention, they are where trust is lost.",
  "Too much happens at once, pick one thing to highlight.",
  "Spacing is uneven and it makes sections blur together.",
  "You explain features but not the outcome I get from them.",
  "I would worry about privacy here and nothing reassures me.",
];
const NEXT = [
  "Show it to five strangers and watch where they hesitate.",
  "Cut the second section and move your proof higher up.",
  "Write one sentence that says who it is for and put it first.",
  "Increase contrast and test it outdoors on a cheap phone.",
  "Add a tiny live example so people can try before signing up.",
  "Measure how many finish the first step, then fix that one.",
];

// Rooms beyond the four defaults.
const ROOMS = [
  { id: "indie-launch", name: "Indie Launch Pad", topic: "Startup Ideas", description: "Shipping this week? Say so." },
  { id: "ui-clinic", name: "UI Clinic", topic: "Design Feedback", description: "Bring a screen, leave with fixes." },
  { id: "backend-corner", name: "Backend Corner", topic: "Code Review", description: "Databases, APIs and late night bugs." },
  { id: "night-owls", name: "Night Owls", topic: "General Chat", description: "For people building after midnight." },
];

const CHATS = {
  "design-roast": [
    "Dropped a poster in the feed, roast me.",
    "Date is too small. That is the whole review.",
    "Fair. What size would you go for?",
    "Make it the second biggest thing on the page.",
    "Also the rings are fighting with the title.",
    "I actually like the rings, just lower their opacity.",
    "Dark mode designs hide bad spacing, change my mind.",
    "They hide it until someone opens it in sunlight.",
    "Anyone good with packaging? Need eyes on a label.",
    "Post it, we are bored.",
  ],
  "code-review": [
    "Is a while(true) agent loop ever acceptable?",
    "Only with a max step count. Otherwise your bill finds out first.",
    "Add a token budget too.",
    "ORM or query builder for a side project?",
    "Query builder. You still learn SQL that way.",
    "Window function query is slow, any ideas?",
    "Index on (sold_at, region) and check the plan.",
    "EXPLAIN ANALYZE before guessing.",
    "Tests for a 20 line limiter, overkill?",
    "No. The reset edge case always bites.",
    "Found it: my map grows forever.",
  ],
  "startup-ideas": [
    "Would you pay 3 dollars a month for local job alerts?",
    "If the first week is free and the jobs are real, maybe.",
    "Who is doing the curation, you?",
    "Me, one hour every morning.",
    "That is your moat and your burnout.",
    "Home food subscription: logistics will eat you.",
    "Start with one office building.",
    "Talk to ten customers before writing code.",
    "Did twelve calls. Four said they would prepay.",
    "Four prepaying is better than four hundred likes.",
  ],
  general: [
    "First time here. No names, nice.",
    "Welcome. Be kind but do not be vague.",
    "What is everyone building?",
    "A recipe app without the life stories.",
    "Take my money.",
    "Clipboard manager, week three.",
    "How many side projects have you finished honestly?",
    "Define finished.",
    "Someone left me real feedback today. Stung. Helped.",
  ],
  "indie-launch": [
    "Launching Thursday. Terrified.",
    "Ship it, fix it Friday.",
    "Where are you announcing?",
    "Two forums and my old mailing list.",
    "Reply to every comment in the first hours.",
    "Got my first signup from a stranger!",
    "That one always feels unreal.",
  ],
  "ui-clinic": [
    "Button or link for secondary actions?",
    "If it changes data, button.",
    "My cards all look the same weight.",
    "Give one of them more space, not more colour.",
    "Contrast checker says 3.9, close enough?",
    "No. Fix it, it takes a minute.",
  ],
  "backend-corner": [
    "Soft delete or hard delete?",
    "Soft delete for moderation, hard delete when the user asks.",
    "Do triggers belong in a web app?",
    "For counters and limits, yes. They never forget.",
    "Migrations saved me today.",
    "Rollback tested or just hoped?",
    "Hoped. Going to test it now.",
  ],
  "night-owls": [
    "3am and the bug was a missing await.",
    "It is always a missing await.",
    "Or cache.",
    "Go to sleep, the code will wait.",
    "The code waits. The deadline does not.",
  ],
};

// Planted junk so the moderation queue (/admin) has something real in it.
const SPAM_REVIEW = "BUY CHEAP FOLLOWERS NOW, visit my page for the best prices anywhere!";
const SPAM_MESSAGES = [
  ["general", "FREE CRYPTO!!! send me your wallet and double it today"],
  ["startup-ideas", "Click here for 10000 followers in one night, guaranteed"],
];

module.exports = { DEMO_PASSWORD, USERS, PROFILES, FOR_SALE, PRIVATE_TITLES, CONNECTIONS, THREADS, PROJECTS, GOOD, IMPROVE, NEXT, ROOMS, CHATS, SPAM_REVIEW, SPAM_MESSAGES };
