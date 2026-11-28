const crypto = require("crypto");
const { hash, verify } = require("@node-rs/argon2");
const db = require("../db");
const env = require("../config/env");
const { anonLabel, randomAnonNo } = require("../utils/identity");

const COOKIE = "af_session";
const DAY = 24 * 60 * 60 * 1000;
const REMEMBER_DAYS = 30;

const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

const hashPassword = (password) => hash(password); // argon2id

async function verifyPassword(hashed, password) {
  try {
    return await verify(hashed, password);
  } catch {
    return false;
  }
}

const sessionCookie = (expires) => ({
  httpOnly: true, sameSite: "lax", secure: env.isProd, path: "/", ...(expires ? { expires } : {}),
});

/**
 * `anonymous` is fixed for the life of the session. With `remember` the cookie lasts 30 days;
 * without it the cookie ends when the browser closes (and the server drops it after a day).
 */
async function createSession(res, accountId, { anonymous = false, remember = false } = {}) {
  const token = crypto.randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + (remember ? REMEMBER_DAYS : 1) * DAY);
  await db("sessions").insert({ account_id: accountId, token_hash: sha256(token), expires_at: expires, anonymous, remember });
  res.cookie(COOKIE, token, sessionCookie(remember ? expires : null));
}

/** A remembered session that is in use keeps getting 30 more days (updated at most once a day). */
async function keepSessionAlive(req, res, user) {
  if (!user?.remember || user.expires_at - Date.now() > (REMEMBER_DAYS - 1) * DAY) return;
  const expires = new Date(Date.now() + REMEMBER_DAYS * DAY);
  await db("sessions").where({ id: user.session_id }).update({ expires_at: expires });
  res.cookie(COOKIE, req.cookies[COOKIE], sessionCookie(expires));
}

/** Give the account its anonymous number the first time it is needed; it never changes after. */
async function ensureAnonNo(accountId) {
  for (let i = 0; i < 100; i++) {
    const row = await db("profiles").where({ account_id: accountId }).first("anon_no");
    if (row.anon_no !== null) return row.anon_no;
    try {
      // "WHERE anon_no IS NULL": two log ins at once still end up with one number.
      await db("profiles").where({ account_id: accountId }).whereNull("anon_no").update({ anon_no: randomAnonNo() });
    } catch (e) {
      if (e.code !== "23505") throw e; // taken by someone else: try another
    }
  }
  throw new Error("Couldn't allocate an anonymous number.");
}

/** End the session the request came with, without touching the cookie. */
async function revokeSession(req) {
  const token = req.cookies?.[COOKIE];
  if (token) await db("sessions").where({ token_hash: sha256(token) }).del();
}

async function destroySession(req, res) {
  await revokeSession(req);
  res.clearCookie(COOKIE, { path: "/" });
}

const USER_COLUMNS = [
  "a.id", db.raw("a.email::text as email"), "a.role", "p.handle",
  "p.builder_score", "p.reviewer_score", "p.subscription_status",
  "p.anon_no", "p.display_name", "p.field", "p.headline", "p.company", "p.bio", "p.onboarded",
  db.raw(`(SELECT count(*)::int FROM connections c
            WHERE c.status = 'accepted' AND a.id IN (c.requester_id, c.addressee_id)) AS connections_count`),
];

/** Resolve the logged-in user from the session cookie, or null. */
async function userFromRequest(req) {
  const token = req.cookies?.[COOKIE];
  if (!token) return null;
  const row = await db("sessions as s")
    .join("accounts as a", "a.id", "s.account_id")
    .join("profiles as p", "p.account_id", "a.id")
    .where("s.token_hash", sha256(token))
    .where("s.expires_at", ">", db.fn.now())
    .whereNull("a.banned_at")
    .first(...USER_COLUMNS, "s.anonymous", "s.remember", "s.expires_at", "s.id as session_id");
  return row || null;
}

/** Same user shape, looked up by account id (used right after login or a change). */
async function userById(id, anonymous = false) {
  const row = await db("accounts as a")
    .join("profiles as p", "p.account_id", "a.id")
    .where("a.id", id)
    .first(...USER_COLUMNS);
  return row && { ...row, anonymous };
}

const isPro = (u) => u.subscription_status === "active";

/** What the client may know about itself. `uid` is the caller's own id only. */
function meJson(u) {
  // An anonymous session is told nothing that names the person, so no screen can show it.
  if (u.anonymous) {
    return {
      user: { uid: u.id, email: null, role: u.role },
      profile: {
        anonymous: true,
        handle: anonLabel(u.anon_no),
        anonymous_handle: anonLabel(u.anon_no),
        identity_mode: "anonymous",
        display_name: null,
        onboarded: true,
        subscription_status: u.subscription_status,
      },
    };
  }
  return {
    user: { uid: u.id, email: u.email, role: u.role },
    profile: {
      anonymous: false,
      email: u.email,
      handle: u.handle,
      anonymous_handle: u.handle,
      identity_mode: u.display_name ? "named" : "anonymous",
      display_name: u.display_name,
      field: u.field,
      headline: u.headline,
      company: u.company,
      bio: u.bio,
      onboarded: u.onboarded,
      connections_count: u.connections_count,
      builder_score: u.builder_score,
      reviewer_score: u.reviewer_score,
      subscription_status: u.subscription_status,
    },
  };
}

function newResetToken() {
  const token = crypto.randomBytes(32).toString("base64url");
  return { token, hash: sha256(token) };
}

module.exports = {
  hashPassword, verifyPassword, createSession, keepSessionAlive, ensureAnonNo, revokeSession, destroySession, userFromRequest, userById,
  isPro, meJson, newResetToken, hashToken: sha256,
};
