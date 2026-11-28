// What the sign up and reset forms check before sending. The server checks the same things
// (backend/src/utils/credentials.js), plus the list of blocked email domains.

// Length first; once that is met, the kinds of characters.
export function passwordError(password: string) {
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (password.length > 128) return "Password can't be longer than 128 characters.";
  const mixed =
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    new RegExp("[^\\p{L}\\p{N}\\s]", "u").test(password); // not a letter, number or space
  return mixed ? "" : "Password must contain 1 small letter, 1 capital letter, 1 number and 1 special character.";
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
