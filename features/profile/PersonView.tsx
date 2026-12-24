"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { FolderOpen } from "lucide-react";
import { ProjectGrid } from "@/components/project/ProjectCard";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState, Loading, PageMessage } from "@/components/ui/Feedback";
import { Page } from "@/components/ui/Page";
import { AnonymousNotice, isAnonymousRefusal } from "@/features/auth/Gate";
import { useQuery } from "@/hooks/use-query";
import { useAuth } from "@/lib/auth-context";
import { displayName, handleOf } from "@/lib/person";
import { SITE_NAME } from "@/lib/site";
import { getPerson } from "@/services/network";
import ProfileHeader from "./ProfileHeader";

/** Someone else's profile. */
export default function PersonView({ handle }: { handle: string }) {
  const { viewer, userProfile } = useAuth();
  const router = useRouter();
  const isMe = handleOf(userProfile) === handle;
  const { data, error, loading, reload } = useQuery(viewer && !isMe ? `person:${handle}:${viewer}` : null, () => getPerson(handle));

  useEffect(() => {
    if (isMe) router.replace("/profile");
  }, [isMe, router]);

  const name = displayName(data?.person);
  useEffect(() => {
    if (name) document.title = `${name} · ${SITE_NAME}`;
  }, [name]);

  if (loading) return <Loading label="Loading profile" />;
  if (isAnonymousRefusal(error)) return <AnonymousNotice what="Profiles" />;
  if (!data) {
    if (error?.status && error.status !== 404) return <Page><ErrorState title="Couldn't load this profile." onRetry={reload} /></Page>;
    return (
      <PageMessage code="404" title="Profile not found" action={<ButtonLink href="/network">Find people</ButtonLink>}>
        This person may have changed their handle or deleted their account.
      </PageMessage>
    );
  }

  const forSale = data.projects.filter((p) => p.for_sale);
  const others = data.projects.filter((p) => !p.for_sale);
  return (
    <Page>
      <ProfileHeader person={data.person} />
      {forSale.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-black mb-4">For sale</h2>
          <ProjectGrid projects={forSale} />
        </section>
      )}
      {(others.length > 0 || forSale.length === 0) && (
        <section>
          <h2 className="text-xl font-black mb-4">Projects <span className="text-fog mono text-base">({others.length})</span></h2>
          {others.length ? <ProjectGrid projects={others} /> : <EmptyState icon={FolderOpen}>No public projects yet.</EmptyState>}
        </section>
      )}
    </Page>
  );
}
