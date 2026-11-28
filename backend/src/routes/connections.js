const { Router } = require("express");
const db = require("../db");
const { ApiError } = require("../utils/errors");
const { rateLimit } = require("../utils/rateLimit");
const { requireNamed } = require("../middleware/auth");
const { peopleByIds, personJson, findByHandle } = require("../services/people");

const router = Router();
router.use(requireNamed);

router.get("/", async (req, res) => {
  const me = req.user.id;
  const rows = await db("connections")
    .where("requester_id", me)
    .orWhere("addressee_id", me)
    .orderBy("created_at", "desc");
  const other = (c) => (c.requester_id === me ? c.addressee_id : c.requester_id);
  const people = await peopleByIds(rows.map(other), req.user);
  const pick = (filter) => rows.filter(filter).map((c) => people.get(other(c)));
  res.json({
    connections: pick((c) => c.status === "accepted"),
    incoming: pick((c) => c.status === "pending" && c.addressee_id === me),
    outgoing: pick((c) => c.status === "pending" && c.requester_id === me),
  });
});

async function target(req) {
  const row = await findByHandle(req.params.handle, req.user);
  if (!row) throw new ApiError(404, "not_found", "No one with that handle.");
  if (row.account_id === req.user.id) throw new ApiError(400, "self_connection", "That's you.");
  return row.account_id;
}

/** Every change answers with the person and the new connection_status. */
async function reply(req, res) {
  res.json({ person: personJson(await findByHandle(req.params.handle, req.user), req.user) });
}

/** Accept the request `from` sent to `me`. Resolves to 0 when there is none. */
const accept = (from, me) =>
  db("connections").where({ requester_id: from, addressee_id: me, status: "pending" }).update({ status: "accepted" });

// Send a request. If they already asked me, this accepts theirs.
router.post("/:handle", async (req, res) => {
  const them = await target(req);
  if (!(await accept(them, req.user.id))) {
    rateLimit(`connect:${req.user.id}`, 30, 60 * 60 * 1000);
    // A second request for the same pair is a no-op (unique pair index).
    await db.raw("INSERT INTO connections (requester_id, addressee_id) VALUES (?, ?) ON CONFLICT DO NOTHING", [req.user.id, them]);
  }
  await reply(req, res);
});

router.post("/:handle/accept", async (req, res) => {
  const them = await target(req);
  if (!(await accept(them, req.user.id))) throw new ApiError(404, "not_found", "There's no request from this person.");
  await reply(req, res);
});

// Cancel my request, decline theirs, or remove the connection.
router.delete("/:handle", async (req, res) => {
  const them = await target(req);
  await db("connections")
    .where({ requester_id: req.user.id, addressee_id: them })
    .orWhere({ requester_id: them, addressee_id: req.user.id })
    .del();
  await reply(req, res);
});

module.exports = router;
