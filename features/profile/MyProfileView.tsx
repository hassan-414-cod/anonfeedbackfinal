"use client";

import Link from "next/link";
import OwnProjects from "@/components/project/OwnProjects";
import { Loading } from "@/components/ui/Feedback";
import { Page } from "@/components/ui/Page";
import { Tabs } from "@/components/ui/Tabs";
import Gate from "@/features/auth/Gate";
import { useMyProjects } from "@/hooks/use-my-projects";
import { useQuery } from "@/hooks/use-query";
import { oneOf, useUrlState } from "@/hooks/use-url-state";
import { useAuth } from "@/lib/auth-context";
import { handleOf, isAnonymous } from "@/lib/person";
import { getMyFeedback } from "@/services/account";
import ProfileHeader from "./ProfileHeader";
import ReviewList from "./ReviewList";

export default function MyProfileView() {
  const { user, userProfile } = useAuth();
  const url = useUrlState();
  const tab = oneOf(["projects", "reviews"], url.get("tab"));
  const mine = useMyProjects(user?.uid ?? null);
  const reviews = useQuery(user && `my-feedback:${user.uid}`, getMyFeedback);

  if (!user) return <Gate message="Log in to see your profile." />;
  if (!userProfile) return <Loading />;

  const publicCount = mine.projects?.filter((p) => p.visibility !== "private").length;
  return (
    <Page>
      <ProfileHeader person={{ ...userProfile, projects_count: publicCount ?? userProfile.projects_count }} isMe />
      <div className="mb-6">
        <Tabs
          label="Your profile"
          value={tab}
          onChange={(id) => url.set({ tab: id === "projects" ? "" : id })}
          tabs={[
            { id: "projects", label: "My projects", count: mine.projects?.length },
            { id: "reviews", label: "Feedback I gave", count: reviews.data?.length },
          ]}
        />
      </div>
      {tab === "projects" ? <OwnProjects mine={mine} /> : <ReviewList reviews={reviews.data} loading={reviews.loading} onRetry={reviews.reload} />}
      <p className="card p-5 mt-8 text-sm text-fog">
        Your anonymous handle is <span className="mono text-paper">{handleOf(userProfile)}</span>
        {isAnonymous(userProfile) ? ". This is what people see." : ". People see your name instead."}{" "}
        <Link href="/settings" className="text-acid font-bold hover:underline">Change it in settings</Link>
      </p>
    </Page>
  );
}
