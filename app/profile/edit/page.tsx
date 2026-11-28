"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import Gate from "@/components/Gate";
import ProfileForm from "@/components/ProfileForm";

export default function EditProfilePage() {
  const { user, userProfile } = useAuth();
  const router = useRouter();
  if (!user) return <Gate message="Log in to edit your profile." />;
  if (!userProfile) return null;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-10 fade-up">
      <Link href="/profile" className="inline-flex items-center gap-2 text-sm text-fog hover:text-paper mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to profile
      </Link>
      <h1 className="text-3xl font-black tracking-tight mb-8">Edit profile</h1>
      <ProfileForm submitLabel="Save changes" onSaved={() => router.push("/profile")} />
    </div>
  );
}
