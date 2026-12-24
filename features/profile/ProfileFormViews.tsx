"use client";

import { useRouter } from "next/navigation";
import { Loading } from "@/components/ui/Feedback";
import { BackLink, Page, PageHeader } from "@/components/ui/Page";
import Gate, { AnonymousNotice } from "@/features/auth/Gate";
import { MOCK_MODE, SAMPLE_PREVIEW } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import ProfileForm from "./ProfileForm";

function useFormPage(message: string) {
  const { user, userProfile } = useAuth();
  const router = useRouter();
  let instead: React.ReactNode = null;
  if (!user) instead = <Gate message={message} />;
  else if (!userProfile) instead = <Loading />;
  // The server refuses profile changes from an anonymous login; sample data has no such rule.
  else if (userProfile.anonymous && !MOCK_MODE && !SAMPLE_PREVIEW) instead = <AnonymousNotice what="Profile details" />;
  return { instead, form: (label: string) => userProfile && <ProfileForm profile={userProfile} submitLabel={label} onSaved={() => router.push("/profile")} /> };
}

export function EditProfileView() {
  const { instead, form } = useFormPage("Log in to edit your profile.");
  if (instead) return instead;
  return (
    <Page>
      <BackLink href="/profile">Back to profile</BackLink>
      <PageHeader title="Edit profile" />
      {form("Save changes")}
    </Page>
  );
}

export function OnboardingView() {
  const { instead, form } = useFormPage("Create an account to set up your profile.");
  if (instead) return instead;
  return (
    <Page>
      <PageHeader
        eyebrow={<><span className="live-dot" /> step 2 of 2</>}
        title="Set up your profile"
        intro="Tell people what you do so the right ones find your projects. Show your name or stay anonymous: it's your call, and you can change it later."
      />
      {form("Save and continue")}
    </Page>
  );
}
