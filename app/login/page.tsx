"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import AuthForm from "@/features/auth/AuthForm";

export default function LoginPage() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  return (
    <div className="flex flex-col flex-grow items-center px-4 py-16 w-full">
      <div className="w-full max-w-md card p-6 sm:p-10">
        <h1 className="text-3xl font-black tracking-tight mb-1">Welcome back.</h1>
        <p className="text-fog text-sm mb-6">Log in with your name, or join as anonymous.</p>
        <AuthForm mode="login" onModeChange={() => router.push("/signup")} onDone={() => router.push("/")} />
      </div>
    </div>
  );
}
