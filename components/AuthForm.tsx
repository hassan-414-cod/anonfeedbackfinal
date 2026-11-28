"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { EyeOff, Loader2 } from "lucide-react";
import { authMessage, displayName } from "@/lib/helpers";
import { useAuth } from "@/lib/auth-context";
import PasswordInput from "./PasswordInput";

export default function AuthForm({
  mode,
  onModeChange,
  onDone,
}: {
  mode: "login" | "signup";
  onModeChange: (m: "login" | "signup") => void;
  /** Called after a successful log in. Signing up leads to the log in form instead. */
  onDone: () => void;
}) {
  const { toast, refreshProfile } = useAuth();
  const isLogin = mode === "login";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState<"named" | "anonymous" | null>(null);

  // The email is kept when switching between the two forms; passwords are not.
  useEffect(() => {
    setPassword("");
    setConfirm("");
    setError("");
  }, [mode]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Which button was pressed (Enter presses the first one: a normal log in).
    const anonymous = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "anonymous";
    setError("");
    if (!isLogin && password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }

    setLoading(anonymous ? "anonymous" : "named");
    try {
      if (isLogin) {
        const { profile } = await api("/auth/login", { json: { email, password, remember, anonymous } });
        await refreshProfile();
        toast(`Logged in as ${displayName(profile)}.`, "success");
        onDone();
      } else {
        await api("/auth/signup", { json: { name, email, password } });
        toast("Account created. Log in to continue.", "success");
        onModeChange("login");
      }
    } catch (err: any) {
      setError(authMessage(err));
    } finally {
      setLoading(null);
    }
  };

  const reset = async () => {
    if (!email) {
      setError("Enter your email above first, then press reset again.");
      return;
    }
    try {
      await api("/auth/password-reset", { json: { email } });
      toast("If that account exists, a reset link was created. No email service yet: it's printed in the backend console.", "success");
      setError("");
    } catch (err: any) {
      setError(authMessage(err));
    }
  };

  const spinner = <Loader2 className="h-5 w-5 animate-spin" />;

  return (
    <>
      {error && (
        <div
          role="alert"
          className="bg-alert/10 border border-alert/40 text-alert p-3 rounded-lg mb-5 text-sm"
        >
          {error}
        </div>
      )}
      <form onSubmit={submit} className="space-y-4">
        {!isLogin && (
          <div>
            <label className="label" htmlFor="auth-name">Name</label>
            <input
              id="auth-name"
              required
              minLength={2}
              maxLength={60}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field"
              placeholder="Your name"
            />
          </div>
        )}
        <div>
          <label className="label" htmlFor="auth-email">
            Email {!isLogin && <span className="normal-case">(never shown)</span>}
          </label>
          <input
            id="auth-email"
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field"
            placeholder="you@example.com"
          />
        </div>
        <PasswordInput
          id="auth-password"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete={isLogin ? "current-password" : "new-password"}
        />
        {!isLogin && (
          <PasswordInput
            id="auth-confirm"
            label="Confirm password"
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
          />
        )}

        {isLogin ? (
          <>
            <div className="flex items-center justify-between gap-3 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-acid)]"
                />
                Remember me
              </label>
              <button type="button" onClick={reset} className="text-xs text-fog hover:text-paper underline">
                Forgot password?
              </button>
            </div>
            <button type="submit" value="named" disabled={!!loading} className="btn btn-acid w-full h-12">
              {loading === "named" ? spinner : "Log in"}
            </button>
            <button type="submit" value="anonymous" disabled={!!loading || !email || !password} className="btn btn-ghost w-full h-12">
              {loading === "anonymous" ? spinner : (<><EyeOff className="w-4 h-4" /> Join as anonymous</>)}
            </button>
            <p className="text-xs text-fog text-center">
              Anonymous shows only your anonymous number. Your name and email stay hidden.
            </p>
          </>
        ) : (
          <button type="submit" disabled={!!loading} className="btn btn-acid w-full h-12">
            {loading ? spinner : "Sign up"}
          </button>
        )}
      </form>
      <div className="mt-6 text-center text-sm text-fog">
        {isLogin ? "New here?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => onModeChange(isLogin ? "signup" : "login")}
          className="text-acid font-bold hover:underline"
        >
          {isLogin ? "Create an account" : "Log in"}
        </button>
      </div>
    </>
  );
}
