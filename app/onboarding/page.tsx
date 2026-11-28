"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import Gate from "@/components/Gate";
import ProfileForm from "@/components/ProfileForm";
import { AFTER_AUTH_PATH } from "@/lib/features";

export default function OnboardingPage() {
  const { user } = useAuth();
  const router = useRouter();
  if (!user) return <Gate message="Create an account to set up your profile." />;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-10 fade-up">
      <div className="chip mb-4"><span className="live-dot" /> step 2 of 2</div>
      <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-2">Set up your profile</h1>
      <p className="text-fog mb-10 max-w-2xl">
        Tell people what you do so the right ones find your projects. Show your name or stay anonymous: it&apos;s your call, and you can change it later.
      </p>
      <ProfileForm submitLabel="Save and continue" onSaved={() => router.push(AFTER_AUTH_PATH)} />
    </div>
  );
}
