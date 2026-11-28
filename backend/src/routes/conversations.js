const { Router } = require("express");
const { z } = require("zod");
const db = require("../db");
const { ApiError } = require("../utils/errors");
const { parse } = require("../utils/validate");
const { rateLimit } = require("../utils/rateLimit");
const { requireNamed } = require("../middleware/auth");
const { peopleByIds, personJson, findByHandle } = require("../services/people");

const router = Router();
router.use(requireNamed);

const messageJson = (m, viewer) => ({
  id: String(m.id),
  text: m.body,
  is_mine: m.sender_id === viewer.id,
  created_at: m.created_at,
  project_id: m.project_id,
});

router.get("/", async (req, res) => {
  const me = req.user.id;
  const { rows } = await db.raw(
    `SELECT CASE WHEN c.user_a = :me THEN c.user_b ELSE c.user_a END AS other_id,
            last.body, last.created_at, last.sender_id,
            (SELECT count(*)::int FROM direct_messages d
              WHERE d.conversation_id = c.id AND d.sender_id <> :me AND d.read_at IS NULL) AS unread
       FROM conversations c
       JOIN LATERAL (SELECT body, created_at, sender_id FROM direct_messages
                      WHERE conversation_id = c.id ORDER BY id DESC LIMIT 1) last ON true
      WHERE c.user_a = :me OR c.user_b = :me
      ORDER BY last.created_at DESC
      LIMIT 200`,
    { me },
  );
  const people = await peopleByIds(rows.map((r) => r.other_id), req.user);
  res.json({
    conversations: rows.map((r) => ({
      person: people.get(r.other_id),
      last_message: { text: r.body, created_at: r.created_at, is_mine: r.sender_id === me },
      unread: r.unread,
    })),
  });
});

async function target(req) {
  const row = await findByHandle(req.params.handle, req.user);
  if (!row) throw new ApiError(404, "not_found", "No one with that handle.");
  if (row.account_id === req.user.id) throw new ApiError(400, "self_message", "You can't message yourself.");
  return row;
}

// Conversations store the pair in a fixed order. Lower-case UUID strings sort like Postgres uuids.
const pair = (x, y) => (x < y ? { user_a: x, user_b: y } : { user_a: y, user_b: x });

// Oldest first (last 500). Opening the thread marks their messages as read.
router.get("/:handle", async (req, res) => {
  const them = await target(req);
  const convo = await db("conversations").where(pair(req.user.id, them.account_id)).first("id");
  let messages = [];
  if (convo) {
    await db("direct_messages")
      .where({ conversation_id: convo.id, sender_id: them.account_id })
      .whereNull("read_at")
      .update({ read_at: db.fn.now() });
    messages = (await db("direct_messages").where({ conversation_id: convo.id }).orderBy("id", "desc").limit(500)).reverse();
  }
  res.json({ person: personJson(them, req.user), messages: messages.map((m) => messageJson(m, req.user)) });
});

const sendSchema = z.object({
  text: z.string().trim().min(1, "Write a message first.").max(2000),
  project_id: z.string().uuid().optional(),
});

router.post("/:handle", async (req, res) => {
  rateLimit(`dm:${req.user.id}`, 5, 5000);
  const { text, project_id } = parse(sendSchema, req.body);
  const them = await target(req);

  // A message may only point at a named project of one of the two people. Accepting an anonymous
  // one would let anybody test who posted it.
  const project = project_id
    ? await db("projects")
        .where({ id: project_id, anonymous: false })
        .whereIn("owner_id", [req.user.id, them.account_id])
        .first("id")
    : null;

  const message = await db.transaction(async (trx) => {
    const [convo] = await trx("conversations")
      .insert(pair(req.user.id, them.account_id))
      .onConflict(["user_a", "user_b"])
      .merge({ last_message_at: trx.fn.now() })
      .returning("id");
    const [created] = await trx("direct_messages")
      .insert({ conversation_id: convo.id, sender_id: req.user.id, body: text, project_id: project?.id ?? null })
      .returning("*");
    return created;
  });
  res.json({ message: messageJson(message, req.user) });
});

module.exports = router;
