const { Router } = require("express");
const { z } = require("zod");
const db = require("../db");
const { FIELDS } = require("../constants");
const env = require("../config/env");
const { ApiError } = require("../utils/errors");
const { parse } = require("../utils/validate");
const { generateHandle } = require("../utils/handle");
const { requireUser, requireNamed } = require("../middleware/auth");
const auth = require("../services/auth");
const { newName } = require("../utils/credentials");
const { projectBase, projectList, feedbackBase, feedbackList } = require("../utils/serialize");

const router = Router();

router.get("/", (req, res) => {
  res.json(req.user ? auth.meJson(req.user) : { user: null, profile: null });
});

router.delete("/", requireUser, async (req, res) => {
  await auth.destroySession(req, res);
  await db("accounts").where({ id: req.user.id }).del(); // cascades to everything they own
  res.json({ ok: true });
});

// Blank text clears the value.
const optional = (max) => z.string().trim().max(max).transform((v) => v || null).optional();

const profileSchema = z.object({
  display_name: z.string().optional(), // same rules as sign up, checked below
  field: z.union([z.enum(FIELDS), z.literal("").transform(() => null)]).optional(),
  headline: optional(60),
  company: optional(60),
  bio: optional(300),
});

router.patch("/profile", requireNamed, async (req, res) => {
  const changes = parse(profileSchema, req.body);
  if (changes.display_name !== undefined) changes.display_name = newName(changes.display_name);
  await db("profiles").where({ account_id: req.user.id }).update({ ...changes, onboarded: true });
  res.json(auth.meJson(await auth.userById(req.user.id, req.user.anonymous)));
});

// "Burn identity": new random handle.
router.post("/handle", requireNamed, async (req, res) => {
  for (let i = 0; i < 8; i++) {
    try {
      await db("profiles").where({ account_id: req.user.id }).update({ handle: generateHandle() });
      return res.json(auth.meJson(await auth.userById(req.user.id, req.user.anonymous)));
    } catch (e) {
      if (e.code !== "23505") throw e; // handle collision: try another
    }
  }
  throw new ApiError(500, "handle_failed", "Couldn't allocate a handle. Try again.");
});

// Demo billing: flips the plan without taking payment. Only when DEMO_BILLING=true.
// In production remove this route and set the plan from a verified payment webhook.
router.post("/plan", requireUser, async (req, res) => {
  if (!env.demoBilling) throw new ApiError(403, "billing_disabled", "Payments aren't enabled yet.");
  const { status } = parse(z.object({ status: z.enum(["active", "inactive"]) }), req.body);
  await db("profiles").where({ account_id: req.user.id }).update({ subscription_status: status });
  res.json(auth.meJson(await auth.userById(req.user.id, req.user.anonymous)));
});

router.get("/projects", requireUser, async (req, res) => {
  const rows = await projectBase().where("p.owner_id", req.user.id).orderBy("p.created_at", "desc");
  res.json({ projects: await projectList(rows, req.user) });
});

// Reviews I gave.
router.get("/feedback", requireUser, async (req, res) => {
  const rows = await feedbackBase().where("fb.reviewer_id", req.user.id).orderBy("fb.created_at", "desc");
  res.json({ feedback: await feedbackList(rows, req.user) });
});

module.exports = router;
