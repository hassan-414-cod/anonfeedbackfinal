// A sign up waiting for its code, kept for this browser tab so a reload doesn't lose it.
// The password is never stored.

export type PendingSignup = { ticket: string; email: string; name: string };

const KEY = "af_signup";

export function readPendingSignup(): PendingSignup | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) || "null");
    return saved?.ticket && saved?.email ? saved : null;
  } catch {
    return null;
  }
}

export function savePendingSignup(pending: PendingSignup) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(pending));
  } catch {
    /* storage unavailable: a reload starts over */
  }
}

export function clearPendingSignup() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
