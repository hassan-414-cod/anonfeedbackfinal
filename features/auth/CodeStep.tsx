"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/api";

const LENGTH = 6;
const EMPTY = Array(LENGTH).fill("");

/** Six boxes for the emailed code. It is checked as soon as the last digit is in. */
export default function CodeStep({
  ticket,
  email,
  onVerified,
  onChangeEmail,
}: {
  ticket: string;
  email: string;
  onVerified: () => void;
  onChangeEmail: () => void;
}) {
  const [digits, setDigits] = useState<string[]>(EMPTY);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState<"verify" | "resend" | null>(null);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  const focus = (i: number) => boxes.current[Math.max(0, Math.min(i, LENGTH - 1))]?.focus();
  useEffect(() => focus(0), []);

  const verify = async (code: string) => {
    setBusy("verify");
    setError("");
    setNotice("");
    try {
      await api("/auth/signup/verify", { json: { ticket, code } });
      onVerified();
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Try again.");
      setDigits(EMPTY);
      setBusy(null);
      setTimeout(() => focus(0), 0);
    }
  };

  /** Put typed or pasted digits in from box `at` onwards. */
  const fill = (at: number, text: string) => {
    if (busy) return;
    const typed = text.replace(/\D/g, "");
    if (!typed) return;
    const start = typed.length >= LENGTH ? 0 : at;
    const next = [...digits];
    for (let i = 0; i < typed.length && start + i < LENGTH; i++) next[start + i] = typed[i];
    setDigits(next);
    setError("");
    focus(start + typed.length);
    if (next.every(Boolean)) verify(next.join(""));
  };

  const keyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const at = digits[i] ? i : Math.max(i - 1, 0);
      setDigits(digits.map((d, n) => (n === at ? "" : d)));
      focus(at);
    } else if (e.key === "ArrowLeft") focus(i - 1);
    else if (e.key === "ArrowRight") focus(i + 1);
  };

  const resend = async () => {
    setBusy("resend");
    setError("");
    setNotice("");
    try {
      await api("/auth/signup/resend", { json: { ticket } });
      setDigits(EMPTY);
      setNotice("A new code is on its way. The old one no longer works.");
      setTimeout(() => focus(0), 0);
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div>
      <p className="text-sm mb-5">
        We sent a 6 digit code to <span className="font-bold break-all">{email}</span>. It works for 10 minutes.
      </p>

      <div className="flex justify-between gap-2" role="group" aria-label="Verification code">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              boxes.current[i] = el;
            }}
            value={d}
            onChange={(e) => fill(i, d ? e.target.value.replace(d, "") || e.target.value : e.target.value)}
            onKeyDown={(e) => keyDown(i, e)}
            onPaste={(e) => {
              e.preventDefault();
              fill(i, e.clipboardData.getData("text"));
            }}
            onFocus={(e) => e.target.select()}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${i + 1}`}
            aria-invalid={!!error}
            readOnly={busy === "verify"}
            className={`field !px-0 h-14 w-full text-center text-2xl font-black ${error ? "!border-alert" : ""}`}
          />
        ))}
      </div>

      <div className="min-h-6 mt-3 text-sm" aria-live="polite">
        {busy === "verify" ? (
          <span className="flex items-center gap-2 text-fog"><Loader2 className="w-4 h-4 animate-spin" /> Checking…</span>
        ) : error ? (
          <span className="text-alert">{error}</span>
        ) : (
          <span className="text-acid">{notice}</span>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button type="button" onClick={resend} disabled={!!busy} className="btn btn-ghost">
          {busy === "resend" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Resend code"}
        </button>
        <button type="button" onClick={onChangeEmail} disabled={!!busy} className="text-sm text-fog hover:text-paper underline">
          Change email
        </button>
      </div>
    </div>
  );
}
