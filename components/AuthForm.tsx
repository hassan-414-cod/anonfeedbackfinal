"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { EyeOff, Loader2 } from "lucide-react";
import { displayName } from "@/lib/helpers";
import { useAuth } from "@/lib/auth-context";
import { emailError, nameError, passwordError } from "@/lib/validation";
import { clearPendingSignup, readPendingSignup, savePendingSignup, type PendingSignup } from "@/lib/pending-signup";
import PasswordInput from "./PasswordInput";
import CodeStep from "./CodeStep";
import ForgotPassword from "./ForgotPassword";
import { FieldError } from "./FormBits";

type Field = "name" | "email" | "password" | "confirm";
type Errors = Partial<Record<Field, string>>;

const FIELD_ORDER: Field[] = ["name", "email", "password", "confirm"];
/** Server answers that belong under one field. */
const SERVER_FIELDS: Record<string, Field> = {
  invalid_name: "name",
  invalid_email: "email",
  email_exists: "email",
  weak_password: "password",
};
const JUST_VERIFIED = "af_login_email";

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
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false); // sign up pressed: the password message now follows the typing
  const [passwordLeft, setPasswordLeft] = useState(false); // done with the first password field
  const [error, setError] = useState("");
  const [loading, setLoading] = useState<"named" | "anonymous" | null>(null);
  const [pending, setPending] = useState<PendingSignup | null>(null); // waiting for the code
  const [forgot, setForgot] = useState(false);
  const closeForgot = useCallback(() => setForgot(false), []);

  // The email is kept when switching between the two forms; passwords are not.
  useEffect(() => {
    setPassword("");
    setConfirm("");
    setErrors({});
    setError("");
    setTried(false);
    setPasswordLeft(false);
    if (mode === "signup") {
      // A reload in the middle of signing up comes back to the code screen.
      const saved = readPendingSignup();
      setPending(saved);
      if (saved) {
        setName(saved.name);
        setEmail(saved.email);
      }
    } else {
      setPending(null);
      const verified = sessionStorage.getItem(JUST_VERIFIED);
      if (verified) {
        sessionStorage.removeItem(JUST_VERIFIED);
        setEmail(verified);
      }
    }
  }, [mode]);

  const edit = (field: Field, set: (v: string) => void) => (value: string) => {
    set(value);
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  /** Show the messages and put the cursor in the first field that has one. */
  const reject = (found: Errors) => {
    setErrors(found);
    const first = FIELD_ORDER.find((f) => found[f]);
    if (first) document.getElementById(`auth-${first}`)?.focus();
    return !!first;
  };

  // Shows by itself once the first password is entered, and goes away when the two match.
  const mismatch = password !== confirm && (confirm || (passwordLeft && password)) ? "Password doesn't match" : "";
  const passwordMessage = (!isLogin && tried && passwordError(password)) || errors.password;

  const signUp = async () => {
    setTried(true);
    setPasswordLeft(true);
    const found: Errors = {
      name: nameError(name),
      email: emailError(email),
      password: passwordError(password),
      confirm: password !== confirm ? "Password doesn't match" : "",
    };
    if (reject(found)) return;

    setLoading("named");
    try {
      const res = await api<{ ticket: string; email: string }>("/auth/signup", { json: { name, email, password } });
      const next = { ticket: res.ticket, email: res.email, name };
      savePendingSignup(next);
      setPassword("");
      setConfirm("");
      setTried(false);
      setPasswordLeft(false);
      setPending(next);
    } catch (err: any) {
      const field = SERVER_FIELDS[err?.code];
      if (field) reject({ [field]: err.message });
      else setError(err?.message || "Something went wrong. Try again.");
    } finally {
      setLoading(null);
    }
  };

  const logIn = async (anonymous: boolean) => {
    if (reject({ email: emailError(email), password: password ? "" : "Please enter your password." })) return;

    setLoading(anonymous ? "anonymous" : "named");
    try {
      const { profile } = await api("/auth/login", { json: { email, password, remember, anonymous } });
      await refreshProfile();
      toast(`Logged in as ${displayName(profile)}.`, "success");
      onDone();
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Try again.");
    } finally {
      setLoading(null);
    }
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    // Which button was pressed (Enter presses the first one: a normal log in).
    const anonymous = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "anonymous";
    if (isLogin) logIn(anonymous);
    else signUp();
  };

  const spinner = <Loader2 className="h-5 w-5 animate-spin" />;

  if (!isLogin && pending) {
    return (
      <CodeStep
        key={pending.ticket}
        ticket={pending.ticket}
        email={pending.email}
        onChangeEmail={() => {
          clearPendingSignup();
          setPending(null);
        }}
        onVerified={() => {
          clearPendingSignup();
          sessionStorage.setItem(JUST_VERIFIED, pending.email);
          toast("Account created. Log in to continue.", "success");
          onModeChange("login");
        }}
      />
    );
  }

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
      <form onSubmit={submit} noValidate className="space-y-4">
        {!isLogin && (
          <div>
            <label className="label" htmlFor="auth-name">Name</label>
            <input
              id="auth-name"
              maxLength={60}
              autoComplete="name"
              value={name}
              onChange={(e) => edit("name", setName)(e.target.value)}
              className={`field ${errors.name ? "!border-alert" : ""}`}
              placeholder="Name"
              aria-invalid={!!errors.name}
            />
            <FieldError id="auth-name" message={errors.name} />
          </div>
        )}
        <div>
          <label className="label" htmlFor="auth-email">
            Email {!isLogin && <span className="normal-case">(never shown)</span>}
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => edit("email", setEmail)(e.target.value)}
            className={`field ${errors.email ? "!border-alert" : ""}`}
            placeholder="Email"
            aria-invalid={!!errors.email}
          />
          <FieldError id="auth-email" message={errors.email} />
        </div>
        <div>
          <PasswordInput
            id="auth-password"
            label="Password"
            value={password}
            onChange={edit("password", setPassword)}
            onBlur={() => setPasswordLeft(true)}
            autoComplete={isLogin ? "current-password" : "new-password"}
            error={passwordMessage}
          />
        </div>
        {!isLogin && (
          <PasswordInput
            id="auth-confirm"
            label="Confirm password"
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
            error={mismatch}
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
              <button type="button" onClick={() => setForgot(true)} className="text-xs text-fog hover:text-paper underline">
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
      {forgot && <ForgotPassword initialEmail={email} onClose={closeForgot} />}
    </>
  );
}
