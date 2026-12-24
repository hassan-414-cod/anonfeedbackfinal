"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { EyeOff, Tag } from "lucide-react";
import { ProjectGrid } from "@/components/project/ProjectCard";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/ui/Feedback";
import { useQuery } from "@/hooks/use-query";
import { listProjects } from "@/services/projects";
import { StartButton } from "./HomeHero";

function Section({ title, href, link, children }: { title: ReactNode; href: string; link: string; children: ReactNode }) {
  return (
    <section className="mb-14">
      <div className="flex items-end justify-between gap-4 mb-5">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">{title}</h2>
        <Link href={href} className="text-sm font-bold text-acid hover:underline shrink-0">{link} →</Link>
      </div>
      {children}
    </section>
  );
}

/** The newest projects, then the ones for sale. `between` goes in the middle. */
export default function HomeProjects({ between }: { between: ReactNode }) {
  const { data: recent, loading, error, reload } = useQuery("recent-projects", () => listProjects(12));
  const forSale = (recent || []).filter((p) => p.for_sale).slice(0, 3);
  return (
    <>
      <Section title="Latest projects" href="/feed" link="See all">
        {loading ? (
          <CardGridSkeleton count={3} />
        ) : error && !recent ? (
          <ErrorState title="Couldn't load the projects." onRetry={reload} />
        ) : recent?.length ? (
          <ProjectGrid projects={recent.slice(0, 6)} />
        ) : (
          <EmptyState icon={EyeOff} title="Nothing here yet" action={<StartButton>Share the first project</StartButton>}>
            Be the first to share something.
          </EmptyState>
        )}
      </Section>
      {between}
      {forSale.length > 0 && (
        <Section title={<><Tag className="w-6 h-6 text-acid" aria-hidden /> For sale</>} href="/feed?sale=1" link="Browse all">
          <ProjectGrid projects={forSale} />
        </Section>
      )}
    </>
  );
}
