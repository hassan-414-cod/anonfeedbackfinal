"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { passwordError } from "@/lib/validation";
import PasswordInput from "@/components/PasswordInput";
import ForgotPassword from "@/components/ForgotPassword";
import { PasswordRules } from "@/components/FormBits";

function ResetForm() {
  const token = useSearchParams().get("token") || "";
  const router = useRouter();
  const { toast, refreshProfile } = useAuth();
  const [link, setLink] = useState<"checking" | "ok" | "bad">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);
  const closeForgot = useCallback(() => setForgot(false), []);

  useEffect(() => {
    if (!token) return setLink("bad");
    api<{ valid: boolean }>("/auth/password-reset/check", { json: { token } })
      .then(({ valid }) => setLink(valid ? "ok" : "bad"))
      .catch(() => setLink("bad"));
  }, [token]);

  const mismatch = confirm && password !== confirm ? "Password doesn't match" : "";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const found = {
      password: passwordError(password),
      confirm: !confirm ? "Please confirm your password." : password !== confirm ? "Password doesn't match" : "",
    };
    setErrors(found);
    if (found.password || found.confirm) {
      document.getElementById(found.password ? "new-password" : "confirm-password")?.focus();
      return;
    }
    setLoading(true);
    try {
      await api("/auth/password-reset/confirm", { json: { token, password } });
      await refreshProfile(); // every session was ended, maybe this one too
      toast("Password updated. Log in with it.", "success");
      router.push("/login");
    } catch (err: any) {
      if (err?.code === "invalid_token") setLink("bad");
      else if (err?.code === "weak_password" || err?.code === "same_password") setErrors({ password: err.message });
      else setError(err?.message || "Something went wrong. Try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-grow items-center px-4 py-16 w-full">
      <div className="w-full max-w-md card p-6 sm:p-10">
        <h1 className="text-3xl font-black tracking-tight mb-1">New password</h1>
        {link === "checking" ? (
          <div className="py-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-acid" /></div>
        ) : link === "bad" ? (
          <>
            <p className="text-fog text-sm mt-2 mb-6">This reset link is invalid or expired.</p>
            <button onClick={() => setForgot(true)} className="btn btn-acid">Send a new link</button>
            {forgot && <ForgotPassword onClose={closeForgot} />}
          </>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4 mt-6">
            {error && <div role="alert" className="bg-alert/10 border border-alert/40 text-alert p-3 rounded-lg text-sm">{error}</div>}
            <div>
              <PasswordInput
                id="new-password"
                label="New password"
                value={password}
                onChange={(v) => {
                  setPassword(v);
                  setErrors((x) => ({ ...x, password: undefined }));
                }}
                autoComplete="new-password"
                error={errors.password}
              />
              <PasswordRules password={password} />
            </div>
            <PasswordInput
              id="confirm-password"
              label="Confirm password"
              value={confirm}
              onChange={(v) => {
                setConfirm(v);
                setErrors((x) => ({ ...x, confirm: undefined }));
              }}
              autoComplete="new-password"
              error={mismatch || errors.confirm}
            />
            <button disabled={loading} className="btn btn-acid w-full h-12">
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Set password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetForm />
    </Suspense>
  );
}
