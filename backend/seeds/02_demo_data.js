// Demo members with profiles, projects (with real files), reviews, connections, messages, chat and
// reports, so a fresh install looks alive.
// Runs only against a local, non-production database (or with SEED_DEMO=true), and only once.
// `npm run seed:demo-reset` removes the demo accounts and creates them again.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { hash } = require("@node-rs/argon2");
const env = require("../src/config/env");
const data = require("./demo/data");

const DOMAIN = "@demo.test";
const ASSETS = path.join(__dirname, "assets");
const HOUR = 60 * 60 * 1000;

function allowed() {
  if (process.env.SEED_DEMO) return process.env.SEED_DEMO === "true";
  const host = new URL(process.env.DATABASE_URL).hostname;
  return !env.isProd && ["localhost", "127.0.0.1", "[::1]"].includes(host);
}

// Small seeded generator: every install gets the same demo data.
let state = 20260101;
const random = () => {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
};
const between = (min, max) => min + Math.floor(random() * (max - min + 1));
const pick = (list) => list[Math.floor(random() * list.length)];
const shuffle = (list) => list.map((v) => [random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

/** A one-page text PDF, enough for the browser's viewer. */
function makePdf(lines) {
  const esc = (s) => s.replace(/[\\()]/g, "\\$&");
  const body = lines
    .map((line, i) => `BT /F1 ${i === 0 ? 20 : 12} Tf 60 ${770 - i * 28} Td (${esc(line)}) Tj ET`)
    .join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(body)} >>\nstream\n${body}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((obj, i) => {
    const at = Buffer.byteLength(pdf);
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
    return at;
  });
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf);
}

const CONTENT_TYPES = { ".jpg": "image/jpeg", ".webm": "video/webm", ".pdf": "application/pdf" };

/** Put the project's file where the storage service expects it and describe it for project_files. */
function storeFile(ownerId, project) {
  const name =
    project.type === "doc"
      ? `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}.pdf`
      : project.asset;
  const bytes = project.type === "doc" ? makePdf(project.lines) : fs.readFileSync(path.join(ASSETS, project.asset));
  const key = `projects/${ownerId}/${crypto.randomUUID()}-${name}`;
  fs.mkdirSync(path.dirname(path.join(env.uploadDir, key)), { recursive: true });
  fs.writeFileSync(path.join(env.uploadDir, key), bytes);
  return { storage_key: key, file_name: name, content_type: CONTENT_TYPES[path.extname(name)], size_bytes: bytes.length };
}

exports.seed = async (knex) => {
  if (!allowed()) return console.log("demo seed: skipped (not a local development database)");
  if (await knex("accounts").whereILike("email", `%${DOMAIN}`).first("id")) {
    return console.log("demo seed: demo accounts already exist, nothing to do");
  }

  const now = Date.now();
  const ago = (hours) => new Date(now - hours * HOUR);
  /** A moment between `from` and now. */
  const after = (from, minHours = 1) => new Date(Math.min(from.getTime() + (minHours + random() * 200) * HOUR, now - between(2, 600) * 60 * 1000));
  const password_hash = await hash(data.DEMO_PASSWORD);

  await knex.transaction(async (trx) => {
    /* ---------------------------------------------------------- users */
    const users = [];
    const numbers = new Set(); // anonymous numbers: random length, no two alike
    for (const [name, handle, plan, role] of data.USERS) {
      let anon_no;
      do {
        const digits = between(2, 9);
        anon_no = between(10 ** (digits - 1), 10 ** digits - 1);
      } while (numbers.has(anon_no));
      numbers.add(anon_no);
      const created_at = ago(between(70 * 24, 130 * 24));
      const [{ id }] = await trx("accounts")
        .insert({ email: name + DOMAIN, password_hash, role, email_verified: true, created_at })
        .returning("id");
      const [display_name, field, headline, company, bio] = data.PROFILES[name];
      await trx("profiles").insert({
        account_id: id, handle, subscription_status: plan, created_at, onboarded: true,
        anon_no, display_name, field, headline, company, bio,
      });
      users.push({ id, name, plan });
    }
    const demo = users[0];

    /* ------------------------------------------------------- projects */
    // The demo user owns a few varied projects (one of them private); the rest rotate between members.
    // Nobody exceeds the Free plan's 5 project limit.
    const startsWith = (title) => (prefix) => title.startsWith(prefix);
    const isPrivate = (p) => data.PRIVATE_TITLES.some(startsWith(p.title));
    const mine = new Set([0, 14, 27, ...data.PROJECTS.flatMap((p, i) => (isPrivate(p) ? [i] : []))]);
    const others = users.filter((u) => u !== demo && u.name !== "admin" && u.name !== "moderator");
    const order = shuffle(data.PROJECTS.map((_, i) => i)); // mixes categories in the "newest" feed
    const projects = [];
    let turn = 0;
    for (const [position, index] of order.entries()) {
      const p = data.PROJECTS[index];
      const owner = mine.has(index) ? demo : others[turn++ % others.length];
      const created_at = ago(position * 18 + between(3, 15));
      const sale = Object.entries(data.FOR_SALE).find(([prefix]) => p.title.startsWith(prefix))?.[1];
      const [{ id }] = await trx("projects")
        .insert({
          owner_id: owner.id,
          anonymous: position % 4 === 1, // posted while "joined as anonymous"
          title: p.title,
          category: p.category,
          description: p.description,
          type: p.type,
          link_url: p.type === "link" ? `https://example.com/${index + 1}` : null,
          code_snippet: p.type === "code" ? p.snippet : null,
          download_permission: ["view_only", "download_allowed", "download_allowed", "view_only", "off"][position % 5],
          visibility: isPrivate(p) ? "private" : "public",
          for_sale: !!sale,
          price: sale?.[0] ?? null,
          currency: sale?.[1] ?? "USD",
          created_at,
        })
        .returning("id");
      if (["image", "video", "doc"].includes(p.type)) {
        await trx("project_files").insert({ project_id: id, ...storeFile(owner.id, p) });
      }
      projects.push({ id, owner, created_at, hidden: isPrivate(p) });
    }

    /* -------------------------------------------------------- reviews */
    const reviews = [];
    const given = new Map(users.map((u) => [u.id, 0]));
    for (const [i, project] of projects.entries()) {
      if (project.hidden) continue;
      // The demo user reviews only a handful, so there is plenty left to try the form on.
      const pool = users.filter((u) => u !== demo && u !== project.owner);
      const reviewers = shuffle(pool).slice(0, between(2, 10));
      if (i % 7 === 3 && project.owner !== demo) reviewers.push(demo);
      for (const reviewer of reviewers) {
        // Free reviewers stay under 15 reviews in any 24 hours.
        let created_at = after(project.created_at);
        if (now - created_at < 24 * HOUR && reviewer.plan !== "active") {
          if (given.get(reviewer.id) >= 8) created_at = ago(between(25, 40));
          else given.set(reviewer.id, given.get(reviewer.id) + 1);
        }
        if (created_at < project.created_at) created_at = new Date(project.created_at.getTime() + 60 * 1000);
        const written = random() > 0.15;
        const vote = random() > 0.24 ? "up" : "down";
        reviews.push({
          project_id: project.id,
          reviewer_id: reviewer.id,
          anonymous: random() < 0.3,
          vote,
          whats_good: written && (vote === "up" || random() > 0.5) ? pick(data.GOOD) : "",
          whats_improvable: written ? pick(data.IMPROVE) : "",
          suggested_next_step: written && random() > 0.5 ? pick(data.NEXT) : "",
          created_at,
          helpful: written && project.owner !== demo && random() < 0.4,
        });
      }
    }
    // Spam to moderate, on the newest project the demo user doesn't own.
    const target = projects.find((p) => p.owner !== demo && !p.hidden);
    const spammer = users.find((u) => u !== demo && u !== target.owner && !reviews.some((r) => r.project_id === target.id && r.reviewer_id === u.id));
    reviews.push({ anonymous: true, project_id: target.id, reviewer_id: spammer.id, vote: "down", whats_good: "", whats_improvable: data.SPAM_REVIEW, suggested_next_step: "", created_at: ago(1), helpful: false });

    reviews.sort((a, b) => a.created_at - b.created_at);
    let spamReviewId;
    for (const { helpful, ...review } of reviews) {
      // Counters and scores are filled in by the database triggers.
      const [{ id }] = await trx("feedback").insert(review).returning("id");
      if (helpful) await trx("feedback").where({ id }).update({ marked_helpful: true });
      if (review.whats_improvable === data.SPAM_REVIEW) spamReviewId = id;
    }

    /* ----------------------------------------------------------- chat */
    await trx("rooms")
      .insert(data.ROOMS.map((r) => ({ ...r, created_by: pick(others).id, created_at: ago(between(200, 600)) })))
      .onConflict("id")
      .ignore();

    const messages = [];
    for (const [room_id, lines] of Object.entries(data.CHATS)) {
      let at = now - between(20, 60) * HOUR;
      let last;
      for (const body of lines) {
        at += between(2, 90) * 60 * 1000;
        const author = pick([...others, demo].filter((u) => u !== last));
        last = author;
        messages.push({ room_id, author_id: author.id, anonymous: random() < 0.3, body, created_at: new Date(Math.min(at, now - 60 * 1000)) });
      }
    }
    for (const [room_id, body] of data.SPAM_MESSAGES) {
      messages.push({ room_id, author_id: spammer.id, anonymous: true, body, created_at: new Date(now - 30 * 1000) });
    }
    messages.sort((a, b) => a.created_at - b.created_at);
    const spamIds = [];
    for (const message of messages) {
      const [{ id }] = await trx("room_messages").insert(message).returning("id");
      if (data.SPAM_MESSAGES.some(([, body]) => body === message.body)) spamIds.push(String(id));
    }

    /* ---------------------------------------------- network and inbox */
    const byName = new Map(users.map((u) => [u.name, u.id]));
    await trx("connections").insert(
      data.CONNECTIONS.map(([from, to, status], i) => ({
        requester_id: byName.get(from), addressee_id: byName.get(to), status, created_at: ago(300 - i * 15),
      })),
    );
    for (const [t, [x, y, lines]] of data.THREADS.entries()) {
      const [user_a, user_b] = [byName.get(x), byName.get(y)].sort();
      const start = 40 - t * 9;
      const [{ id: conversation_id }] = await trx("conversations")
        .insert({ user_a, user_b, last_message_at: ago(start - lines.length) })
        .returning("id");
      await trx("direct_messages").insert(
        lines.map(([sender, body, read], i) => ({
          conversation_id, sender_id: byName.get(sender), body,
          created_at: ago(start - i), read_at: read ? ago(start - i - 0.5) : null,
        })),
      );
    }

    /* -------------------------------------------------------- reports */
    const reporters = others.filter((u) => u !== spammer);
    const oldest = projects.filter((p) => !p.hidden).at(-1);
    const report = (target_type, target_id, reason, i, project_id = null) => ({
      reporter_id: reporters[i].id, target_type, target_id, reason, project_id, created_at: ago(6 - i),
    });
    await trx("reports").insert([
      report("feedback", spamReviewId, "Spam", 0, target.id),
      report("message", spamIds[0], "Spam", 1),
      report("message", spamIds[1], "Abuse", 2),
      report("project", oldest.id, "Irrelevant", 3, oldest.id),
    ]);

    console.log(`demo seed: ${users.length} users, ${projects.length} projects, ${reviews.length} reviews, ${messages.length} messages`);
  });
};
