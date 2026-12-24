"use client";

import { Download, Send } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui/Feedback";
import { useQuery } from "@/hooks/use-query";
import { listSent } from "@/services/requests";
import RequestCard from "./RequestCard";

/** Files I asked for and offers I made, with the owner's answer. */
export default function SentRequests({ uid }: { uid: string }) {
  const { data: items, loading, error, reload } = useQuery(`sent:${uid}`, listSent);
  if (loading) return <ListSkeleton count={2} />;
  // The list is new, so an older server answers 404: then there is simply nothing to show yet.
  if (!items && error?.status !== 404) return <ErrorState title="Couldn't load your requests." onRetry={reload} />;
  if (!items?.length) {
    return (
      <EmptyState icon={Send} title="Nothing sent yet" action={<ButtonLink href="/feed" variant="ghost">Explore projects</ButtonLink>}>
        When you ask for a file or make an offer on a project, follow the answer here.
      </EmptyState>
    );
  }
  return (
    <section className="space-y-4">
      <p className="text-fog text-sm">Files you asked for and offers you made on other people&apos;s projects.</p>
      <ul className="space-y-3">
        {items.map((r) => {
          const kind = r.kind || "download";
          return (
            <RequestCard
              key={`${kind}-${r.id}`}
              request={r}
              kind={kind}
              sent
              actions={
                r.status === "approved" && r.project && (
                  <ButtonLink href={`/project/${r.project.id}`} size="sm"><Download className="w-4 h-4" /> Get the file</ButtonLink>
                )
              }
            />
          );
        })}
      </ul>
    </section>
  );
}
