"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { FieldError } from "./FormBits";

/** A password field with a show / hide button. */
export default function PasswordInput({
  id,
  label,
  value,
  onChange,
  onBlur,
  autoComplete,
  placeholder = label,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  autoComplete: "current-password" | "new-password";
  placeholder?: string;
  error?: string;
}) {
  const [shown, setShown] = useState(false);

  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <input
          id={id}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className={`field !pr-12 ${error ? "!border-alert" : ""}`}
          placeholder={placeholder}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? "Hide password" : "Show password"}
          aria-pressed={shown}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-fog hover:text-paper"
        >
          {shown ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      </div>
      <FieldError id={id} message={error} />
    </div>
  );
}
