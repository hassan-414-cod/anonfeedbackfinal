"use client";

import { EyeOff, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Loading } from "@/components/ui/Feedback";
import { useAuth } from "@/lib/auth-context";
import SampleLogin from "./SampleLogin";

/** Shown instead of a page that needs an account. */
export default function Gate({ message }: { message: string }) {
  const { openAuth, loading } = useAuth();
  if (loading) return <Loading label="Checking your account" />;
  return (
    <div className="px-4 my-10">
      <div className="card border-dashed py-16 px-6 text-center max-w-xl mx-auto">
        <Lock className="w-10 h-10 text-acid mx-auto mb-4" aria-hidden />
        <h1 className="text-2xl font-black mb-2">Sign in to continue</h1>
        <p className="text-fog mb-6">{message}</p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Button onClick={() => openAuth("signup")}>Create an account</Button>
          <Button variant="ghost" onClick={() => openAuth("login")}>I have an account</Button>
          <SampleLogin />
        </div>
      </div>
    </div>
  );
}

/** The server's answer when an anonymous login opens something tied to a name. */
export const isAnonymousRefusal = (e?: { code?: string }) => e?.code === "anonymous_session";

export function AnonymousNotice({ what }: { what: string }) {
  const { logout, openAuth } = useAuth();
  const switchAccount = async () => {
    await logout();
    openAuth("login");
  };
  return (
    <div className="px-4 my-10">
      <div className="card border-dashed py-16 px-6 text-center max-w-xl mx-auto">
        <EyeOff className="w-10 h-10 text-ghost mx-auto mb-4" aria-hidden />
        <h1 className="text-2xl font-black mb-2">You&apos;re logged in anonymously</h1>
        <p className="text-fog mb-6">{what} show who you are, so they need a login with your name. Your anonymous posts stay anonymous.</p>
        <Button onClick={switchAccount}>Log in with my name</Button>
      </div>
    </div>
  );
}
