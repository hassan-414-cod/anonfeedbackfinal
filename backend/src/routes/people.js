const { Router } = require("express");
const { ApiError } = require("../utils/errors");
const { requireUser } = require("../middleware/auth");
const { peopleBase, personJson, findByHandle } = require("../services/people");
const { projectBase, projectList } = require("../utils/serialize");

const router = Router();

// Everyone who has set up a profile, except me.
router.get("/", requireUser, async (req, res) => {
  const { q, field } = req.query;
  const query = peopleBase(req.user)
    .where("pr.onboarded", true)
    .whereNot("pr.account_id", req.user.id)
    .whereNull("a.banned_at");
  if (typeof field === "string" && field) query.where("pr.field", field);
  if (typeof q === "string" && q.trim()) {
    const like = `%${q.trim().replace(/[%_\\]/g, "\\$&")}%`;
    query.where((b) =>
      b
        .whereILike("pr.handle", like)
        .orWhereILike("pr.headline", like)
        .orWhereILike("pr.company", like)
        // a hidden name must not be searchable
        .orWhere((n) => n.where("pr.identity_mode", "named").whereILike("pr.display_name", like)),
    );
  }
  const rows = await query.orderBy("pr.reviewer_score", "desc").orderBy("pr.created_at", "asc").limit(100);
  res.json({ people: rows.map((r) => personJson(r, req.user)) });
});

router.get("/:handle", async (req, res) => {
  const row = await findByHandle(req.params.handle, req.user);
  if (!row) throw new ApiError(404, "not_found", "No one with that handle.");
  const query = projectBase().where("p.owner_id", row.account_id).orderBy("p.created_at", "desc");
  // Private and moderated projects are only listed to their owner.
  if (req.user?.id !== row.account_id) query.where("p.visibility", "public").whereNull("p.hidden_at");
  res.json({ person: personJson(row, req.user), projects: await projectList(await query, req.user) });
});

module.exports = router;
