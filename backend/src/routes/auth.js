const crypto = require("crypto");
const { Router } = require("express");
const { z } = require("zod");
const db = require("../db");
const env = require("../config/env");
const { ApiError } = require("../utils/errors");
const { parse } = require("../utils/validate");
const { rateLimit } = require("../utils/rateLimit");
const { generateHandle } = require("../utils/handle");
const { newName, newEmail, newPassword, anyEmail } = require("../utils/credentials");
const auth = require("../services/auth");
const limits = require("../services/limits");
const mailer = require("../services/mailer");

const router = Router();

const CODE_MINUTES = 10;
const RESET_DAYS = 7;

/**
 * Stops one device from mailing lots of different addresses. Devices are told apart by address,
 * which needs TRUST_PROXY behind a reverse proxy; without one everybody shares a single allowance.
 */
function deviceMailLimit(req) {
  rateLimit(`mail:${req.ip}`, env.mailsPerDevice, 60 * 60 * 1000);
}

/* ------------------------------------------------------------------ sign up
   1. /signup          checks the details, emails a code, returns a ticket
   2. /signup/verify   ticket + code creates the account
   The ticket ties the code to the browser that signed up. */

const newCode = () => String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
const codeHash = (ticket, code) => auth.hashToken(`${ticket}:${code}`);
const codeExpiry = () => db.raw(`now() + interval '${CODE_MINUTES} minutes'`);

const codeLocked = () => limits.locked("Too many wrong codes. Request a new code later.");
const emailTaken = () => new ApiError(409, "email_exists", "An account with this email already exists.");

async function mailCode(email, code) {
  try {
    await mailer.sendSignupCode(email, code);
  } catch (e) {
    console.error("Couldn't send the code:", e.message);
    await limits.releaseCodeSend(email);
    throw new ApiError(502, "mail_failed", "We couldn't send the email. Please try again.");
  }
}

router.post("/signup", async (req, res) => {
  const name = newName(req.body?.name);
  const email = newEmail(req.body?.email);
  const password = newPassword(req.body?.password);
  deviceMailLimit(req);

  if (await db("accounts").where({ email }).first("id")) throw emailTaken();
  if (await limits.isLocked(email, "code")) throw codeLocked();
  await limits.claimCodeSend(email);

  const ticket = crypto.randomBytes(32).toString("base64url");
  const code = newCode();
  const password_hash = await auth.hashPassword(password);
  await db("pending_signups").where("created_at", "<", db.raw("now() - interval '1 day'")).del();
  // A newer sign up for the same email replaces the older one, code and all.
  await db("pending_signups")
    .insert({
      ticket_hash: auth.hashToken(ticket), email, name, password_hash,
      code_hash: codeHash(ticket, code), expires_at: codeExpiry(), attempts: 0, created_at: db.fn.now(),
    })
    .onConflict("email")
    .merge();

  await mailCode(email, code);
  res.json({ ticket, email });
});

const ticketSchema = z.string().min(20).max(100);

async function pendingFor(ticket) {
  const row = await db("pending_signups").where({ ticket_hash: auth.hashToken(ticket) }).first();
  if (!row) throw new ApiError(400, "signup_expired", "This sign up is no longer active. Please sign up again.");
  return row;
}

router.post("/signup/resend", async (req, res) => {
  const { ticket } = parse(z.object({ ticket: ticketSchema }), req.body);
  const pending = await pendingFor(ticket);
  deviceMailLimit(req);
  if (await limits.isLocked(pending.email, "code")) throw codeLocked();
  await limits.claimCodeSend(pending.email);

  const code = newCode();
  await db("pending_signups")
    .where({ ticket_hash: pending.ticket_hash })
    .update({ code_hash: codeHash(ticket, code), expires_at: codeExpiry(), attempts: 0 });
  await mailCode(pending.email, code);
  res.json({ ok: true });
});

async function createAccount(pending) {
  await db.transaction(async (trx) => {
    let account;
    try {
      [account] = await trx("accounts")
        .insert({ email: pending.email, password_hash: pending.password_hash, email_verified: true })
        .returning("id");
    } catch (e) {
      if (e.code === "23505") throw emailTaken();
      throw e;
    }
    await trx("pending_signups").where({ ticket_hash: pending.ticket_hash }).del();
    await limits.clear(pending.email, ["password", "code", "resend"], trx);
    // Handles are random; retry on the rare collision.
    for (let i = 0; i < 8; i++) {
      const rows = await trx("profiles")
        .insert({ account_id: account.id, handle: generateHandle(), display_name: pending.name, onboarded: true })
        .onConflict("handle")
        .ignore()
        .returning("handle");
      if (rows.length) return;
    }
    throw new ApiError(500, "handle_failed", "Couldn't create the account. Try again.");
  });
}

router.post("/signup/verify", async (req, res) => {
  const { ticket, code } = parse(
    z.object({ ticket: ticketSchema, code: z.string().regex(/^\d{6}$/, "Enter the 6 digit code.") }),
    req.body,
  );
  const pending = await pendingFor(ticket);
  if (await limits.isLocked(pending.email, "code")) throw codeLocked();

  // Use up one of this code's tries before comparing, so parallel guesses can't get extra ones.
  const [tried] = await db("pending_signups")
    .where({ ticket_hash: pending.ticket_hash })
    .where("attempts", "<", limits.ATTEMPTS)
    .where("expires_at", ">", db.fn.now())
    .update({ attempts: db.raw("attempts + 1") })
    .returning(["attempts", "code_hash"]);
  if (!tried) {
    if (pending.attempts >= limits.ATTEMPTS) throw new ApiError(400, "code_used_up", "Request a new code.");
    throw new ApiError(400, "code_expired", "This code has expired. Request a new one.");
  }

  if (tried.code_hash !== codeHash(ticket, code)) {
    if (tried.attempts >= limits.ATTEMPTS) {
      await limits.lock(pending.email, "code");
      throw codeLocked();
    }
    throw new ApiError(400, "wrong_code", "That code isn't right.");
  }

  await createAccount(pending);
  res.json({ ok: true });
});

/* ------------------------------------------------------------------- log in */

const loginSchema = z.object({
  email: anyEmail,
  password: z.string().min(1).max(200),
  anonymous: z.boolean().default(false),
  remember: z.boolean().default(false),
});

// Checked when the email is unknown, so both cases take the same time.
const dummyHash = auth.hashPassword(crypto.randomBytes(16).toString("hex"));

router.post("/login", async (req, res) => {
  const { email, password, anonymous, remember } = parse(loginSchema, req.body);

  // Known and unknown emails are limited and answered alike.
  const used = await limits.takePasswordAttempt(email);
  const acc = await db("accounts").where({ email }).first("id", "password_hash", "banned_at");
  const correct = await auth.verifyPassword(acc ? acc.password_hash : await dummyHash, password);

  if (!acc || !correct) {
    const left = limits.ATTEMPTS - used;
    if (left <= 0) {
      await limits.lock(email, "password");
      throw limits.locked();
    }
    const hint = left <= 3 ? ` ${left} attempt${left === 1 ? "" : "s"} left.` : "";
    throw new ApiError(401, "invalid_login", `Email or password is incorrect.${hint}`);
  }
  await limits.clear(email, ["password"]);
  if (acc.banned_at) throw new ApiError(403, "banned", "This account has been suspended.");

  if (anonymous) await auth.ensureAnonNo(acc.id);
  await auth.revokeSession(req); // switching identity replaces the old session
  await auth.createSession(res, acc.id, { anonymous, remember });
  res.json(auth.meJson(await auth.userById(acc.id, anonymous)));
});

router.post("/logout", async (req, res) => {
  await auth.destroySession(req, res);
  res.json({ ok: true });
});

/* ----------------------------------------------------------- forgot password */

router.post("/password-reset", async (req, res) => {
  const { email } = parse(z.object({ email: anyEmail }), req.body);
  deviceMailLimit(req);
  await limits.claimResetLink(email);

  const acc = await db("accounts").where({ email }).first("id");
  if (acc) {
    const { token, hash } = auth.newResetToken();
    await db.transaction(async (trx) => {
      await trx("password_resets").where({ account_id: acc.id }).del(); // only the newest link works
      await trx("password_resets").insert({
        token_hash: hash,
        account_id: acc.id,
        expires_at: trx.raw(`now() + interval '${RESET_DAYS} days'`),
      });
    });
    // Not awaited: the answer must not take longer for an email that exists.
    mailer
      .sendResetLink(email, `${env.frontendOrigins[0]}/reset-password?token=${token}`)
      .catch((e) => console.error("Couldn't send the reset link:", e.message));
  }
  // Always the same answer, so this can't be used to find out which emails exist.
  res.json({ ok: true });
});

const tokenSchema = z.string().min(10).max(200);

const validReset = (token, trx = db) =>
  trx("password_resets as r")
    .join("accounts as a", "a.id", "r.account_id")
    .where("r.token_hash", auth.hashToken(token))
    .whereNull("r.used_at")
    .where("r.expires_at", ">", trx.fn.now())
    .first("r.account_id", "a.password_hash", db.raw("a.email::text as email"));

const badLink = () => new ApiError(400, "invalid_token", "This reset link is invalid or expired.");

// Lets the page say "expired" before the person types anything. POST keeps the token out of logs.
router.post("/password-reset/check", async (req, res) => {
  const { token } = parse(z.object({ token: tokenSchema }), req.body);
  res.json({ valid: !!(await validReset(token)) });
});

router.post("/password-reset/confirm", async (req, res) => {
  const { token } = parse(z.object({ token: tokenSchema }), req.body);
  const password = newPassword(req.body.password);

  const reset = await validReset(token);
  if (!reset) throw badLink();
  if (await auth.verifyPassword(reset.password_hash, password)) {
    throw new ApiError(400, "same_password", "Your new password must be different from the old one.");
  }
  const password_hash = await auth.hashPassword(password);

  await db.transaction(async (trx) => {
    const used = await trx("password_resets")
      .where({ token_hash: auth.hashToken(token) })
      .whereNull("used_at")
      .update({ used_at: trx.fn.now() });
    if (!used) throw badLink();
    await trx("accounts").where({ id: reset.account_id }).update({ password_hash });
    await trx("sessions").where({ account_id: reset.account_id }).del(); // log out everywhere
    await limits.clear(reset.email, ["password"], trx); // a reset also unlocks
  });
  res.json({ ok: true });
});

module.exports = router;
