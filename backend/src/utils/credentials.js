// Rules for new accounts and new passwords. The browser shows the same rules (lib/validation.ts);
// these are the ones that count.
const { z } = require("zod");
const { ApiError } = require("./errors");

// Throwaway inboxes, made-up domains and common misspellings. Not exhaustive: the emailed code
// is what proves an address really works.
const BLOCKED_DOMAINS = new Set([
  // temporary inboxes
  "10minutemail.com", "10minutemail.net", "20minutemail.com", "33mail.com", "dispostable.com", "emailondeck.com",
  "fakeinbox.com", "getairmail.com", "getnada.com", "guerrillamail.com", "guerrillamail.net", "guerrillamailblock.com",
  "maildrop.cc", "mailinator.com", "mailnesia.com", "mintemail.com", "mohmal.com", "moakt.com", "sharklasers.com",
  "spamgourmet.com", "temp-mail.io", "temp-mail.org", "tempail.com", "tempmail.com", "tempmail.net", "tempmailo.com",
  "throwawaymail.com", "trashmail.com", "yopmail.com", "yopmail.fr",
  // placeholders
  "example.com", "example.net", "example.org", "test.com", "test.net", "testing.com", "email.com.com", "abc.com", "xyz.com",
  // misspellings
  "gmial.com", "gmai.com", "gmal.com", "gamil.com", "gnail.com", "gmail.co", "gmail.con", "gmail.cm", "gmaill.com",
  "hotmial.com", "hotmai.com", "hotmail.co", "hotmail.con", "yaho.com", "yahooo.com", "yahoo.con", "outlok.com",
  "outloo.com", "outlook.con", "iclod.com", "icloud.con",
]);
const BLOCKED_ENDINGS = [".test", ".example", ".invalid", ".localhost", ".local", ".con"];

const PASSWORD_KINDS = [
  /[a-z]/,
  /[A-Z]/,
  /[0-9]/,
  /[^\p{L}\p{N}\s]/u, // a special character; a space does not count
];

// Words of letters with exactly one space between them, 3 letters or more. Extra spaces are
// refused rather than quietly removed.
function nameProblem(name) {
  if (/^\s|\s$|\s{2}/.test(name)) return "Remove the extra spaces from your name.";
  if (!/^[\p{L}\p{M}]+( [\p{L}\p{M}]+)*$/u.test(name)) return "Please enter a valid name (letters and spaces only).";
  if ((name.match(/\p{L}/gu) || []).length < 3) return "Name must have at least 3 letters.";
  if (name.length > 60) return "Name can't be longer than 60 characters.";
  if (/^anonymous/i.test(name)) return "Please use your name.";
  return "";
}

function newName(value) {
  const name = typeof value === "string" ? value : "";
  const problem = nameProblem(name);
  if (problem) throw new ApiError(400, "invalid_name", problem);
  return name;
}

const anyEmail = z.string().trim().toLowerCase().email().max(254);

function newEmail(value) {
  const parsed = anyEmail.safeParse(value);
  const domain = parsed.success ? parsed.data.split("@")[1] : "";
  if (!parsed.success || BLOCKED_DOMAINS.has(domain) || BLOCKED_ENDINGS.some((end) => domain.endsWith(end))) {
    throw new ApiError(400, "invalid_email", "Please enter a valid email.");
  }
  return parsed.data;
}

function newPassword(value) {
  const password = typeof value === "string" ? value : "";
  if (!/^.{8,}$/su.test(password)) throw new ApiError(400, "weak_password", "Password must be at least 8 characters.");
  if (password.length > 128) throw new ApiError(400, "weak_password", "Password can't be longer than 128 characters.");
  if (!PASSWORD_KINDS.every((kind) => kind.test(password))) throw new ApiError(400, "weak_password", "Password must contain 1 small letter, 1 capital letter, 1 number and 1 special character.");
  return password;
}

module.exports = { newName, newEmail, newPassword, anyEmail };
