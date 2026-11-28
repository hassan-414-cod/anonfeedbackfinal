// What the sign up and reset forms check before sending. The server checks the same things
// (backend/src/utils/credentials.js), plus the list of blocked email domains.

export const PASSWORD_RULES: { label: string; need: string; test: (p: string) => boolean }[] = [
  { label: "8 or more characters", need: "at least 8 characters", test: (p) => p.length >= 8 },
  { label: "1 small letter", need: "a small letter", test: (p) => /[a-z]/.test(p) },
  { label: "1 capital letter", need: "a capital letter", test: (p) => /[A-Z]/.test(p) },
  { label: "1 number", need: "a number", test: (p) => /[0-9]/.test(p) },
  // anything that isn't a letter, number or space
  { label: "1 special character", need: "a special character", test: (p) => new RegExp("[^\\p{L}\\p{N}\\s]", "u").test(p) },
];

export function passwordError(password: string) {
  if (password.length > 128) return "Password can't be longer than 128 characters.";
  const missing = PASSWORD_RULES.filter((r) => !r.test(password)).map((r) => r.need);
  return missing.length ? `Password must include ${missing.join(", ")}.` : "";
}

const NAME = new RegExp("^[\\p{L}\\p{M}]+( [\\p{L}\\p{M}]+)*$", "u");

export function nameError(name: string) {
  if (/^\s|\s$|\s{2}/.test(name)) return "Remove the extra spaces from your name.";
  if (!NAME.test(name)) return "Please enter a valid name (letters and spaces only).";
  if ((name.match(new RegExp("\\p{L}", "gu")) || []).length < 3) return "Name must have at least 3 letters.";
  return name.length > 60 ? "Name can't be longer than 60 characters." : "";
}

export const emailError = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? "" : "Please enter a valid email.";
