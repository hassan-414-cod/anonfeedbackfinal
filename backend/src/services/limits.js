// Sign-in limits, kept per email in the database. Waits grow each time and are only forgotten
// after the right password or code (or a password reset). They never expire on their own.
const db = require("../db");
const { ApiError } = require("../utils/errors");

const ATTEMPTS = 5;
const LOCK_MINUTES = [5, 10, 20, 30, 60, 120, 240, 480]; // after every 5 wrong tries
const RESEND_SECONDS = [60, 120, 300, 600, 1200, 1800, 3600, 7200, 14400, 28800]; // before the next resend
const RESET_LINKS_PER_HOUR = 5;

const ladder = (list) => `(ARRAY[${list.join(",")}])`;

const locked = (message = "Too many attempts. Try again later or reset your password.") =>
  new ApiError(429, "locked", message);

async function isLocked(email, kind) {
  return !!(await db("auth_limits").where({ email, kind }).where("locked_until", ">", db.fn.now()).first("kind"));
}

/** Start the next, longer wait. */
async function lock(email, kind) {
  await db.raw(
    `INSERT INTO auth_limits (email, kind, level, locked_until)
     VALUES (:email, :kind, 1, now() + interval '${LOCK_MINUTES[0]} minutes')
     ON CONFLICT (email, kind) DO UPDATE
       SET level = auth_limits.level + 1,
           count = 0,
           locked_until = now() + ${ladder(LOCK_MINUTES)}[LEAST(auth_limits.level + 1, ${LOCK_MINUTES.length})] * interval '1 minute'`,
    { email, kind },
  );
}

/**
 * Take one of the 5 password tries before checking the password, so parallel requests can't get
 * more. Returns how many have been used; throws while locked.
 */
async function takePasswordAttempt(email) {
  const { rows } = await db.raw(
    `INSERT INTO auth_limits (email, kind, count) VALUES (?, 'password', 1)
     ON CONFLICT (email, kind) DO UPDATE SET count = auth_limits.count + 1
       WHERE auth_limits.locked_until IS NULL OR auth_limits.locked_until <= now()
     RETURNING count`,
    [email],
  );
  if (!rows.length) throw locked();
  if (rows[0].count > ATTEMPTS) {
    await lock(email, "password");
    throw locked();
  }
  return rows[0].count;
}

/** Claim the right to send a verification code now; each one makes the next wait longer. */
async function claimCodeSend(email) {
  const { rows } = await db.raw(
    `INSERT INTO auth_limits (email, kind, count, locked_until)
     VALUES (?, 'resend', 1, now() + interval '${RESEND_SECONDS[0]} seconds')
     ON CONFLICT (email, kind) DO UPDATE
       SET count = auth_limits.count + 1,
           locked_until = now() + ${ladder(RESEND_SECONDS)}[LEAST(auth_limits.count + 1, ${RESEND_SECONDS.length})] * interval '1 second'
       WHERE auth_limits.locked_until <= now()
     RETURNING count`,
    [email],
  );
  if (!rows.length) throw new ApiError(429, "resend_wait", "You can't request a new code yet. Try again later.");
}

/** The email never left: let them try again straight away. */
const releaseCodeSend = (email) =>
  db("auth_limits").where({ email, kind: "resend" }).update({ locked_until: db.fn.now() });

async function claimResetLink(email) {
  await db.transaction(async (trx) => {
    await trx.raw("SELECT pg_advisory_xact_lock(hashtext(?))", [email]); // one request per email at a time
    await trx("reset_requests").where({ email }).where("created_at", "<", trx.raw("now() - interval '1 hour'")).del();
    const [{ n }] = await trx("reset_requests").where({ email }).count({ n: "*" });
    if (Number(n) >= RESET_LINKS_PER_HOUR) {
      throw new ApiError(429, "reset_limit", `You can only send ${RESET_LINKS_PER_HOUR} links in 1 hour.`);
    }
    await trx("reset_requests").insert({ email });
  });
}

/** Forget the limits after a success. */
const clear = (email, kinds, trx = db) => trx("auth_limits").where({ email }).whereIn("kind", kinds).del();

module.exports = { ATTEMPTS, locked, isLocked, lock, takePasswordAttempt, claimCodeSend, releaseCodeSend, claimResetLink, clear };
