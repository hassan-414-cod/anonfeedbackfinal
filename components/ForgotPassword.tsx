"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2, X } from "lucide-react";
import { api } from "@/lib/api";
import { emailError } from "@/lib/validation";
import { FieldError } from "./FormBits";

/** Popup that emails a password reset link. */
export default function ForgotPassword({ initialEmail = "", onClose }: { initialEmail?: string; onClose: () => void }) {
  const [email, setEmail] = useState(emailError(initialEmail) ? "" : initialEmail);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // Escape closes this popup only, not the log in dialog under it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const invalid = emailError(email);
    setError(invalid);
    if (invalid) return;
    setBusy(true);
    setSent(false);
    try {
      await api("/auth/password-reset", { json: { email: email.trim() } });
      setSent(true);
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onMouseDown={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Forgot password"
    >
      <div className="fade-up w-full max-w-sm card p-6 relative">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 text-fog hover:text-paper">
          <X className="h-5 w-5" />
        </button>
        <h2 className="text-xl font-black mb-1">Forgot password</h2>
        <p className="text-fog text-sm mb-5">We&apos;ll email you a link to set a new one. It works for 7 days.</p>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <label className="label" htmlFor="forgot-email">Email</label>
            <input
              id="forgot-email"
              type="email"
              autoFocus
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
                setSent(false);
              }}
              className={`field ${error ? "!border-alert" : ""}`}
              placeholder="Email"
            />
            <FieldError id="forgot-email" message={error} />
          </div>
          {sent && (
            <p role="status" className="text-sm text-acid">
              If an account exists, we&apos;ve sent a link to your email.
            </p>
          )}
          <button disabled={busy} className="btn btn-acid w-full h-11">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : sent ? "Send again" : "Send link"}
          </button>
        </form>
      </div>
    </div>,
    document.body,
  );
}
