"use client";

import { useState } from "react";
import { FolderOpen } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/ui/Feedback";
import { SearchInput } from "@/components/ui/Fields";
import { FilterChips } from "@/components/ui/Tabs";
import type { useMyProjects } from "@/hooks/use-my-projects";
import { filterOwn, OWNER_FILTERS, type OwnerFilter } from "@/lib/filter-projects";
import OwnerProjectCard from "./OwnerProjectCard";

/** My projects with search and filters, on the dashboard and on my profile. */
export default function OwnProjects({ mine }: { mine: ReturnType<typeof useMyProjects> }) {
  const [filter, setFilter] = useState<OwnerFilter>("all");
  const [q, setQ] = useState("");
  const { projects, loading, reload, change, remove } = mine;

  if (loading) return <CardGridSkeleton count={3} />;
  if (!projects) return <ErrorState title="Couldn't load your projects." onRetry={reload} />;
  if (projects.length === 0) {
    return (
      <EmptyState icon={FolderOpen} title="No projects yet" action={<ButtonLink href="/projects?tab=new">Upload your first project</ButtonLink>}>
        Share something you&apos;re working on and see what people think.
      </EmptyState>
    );
  }

  const shown = filterOwn(projects, filter, q);
  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-5">
        <SearchInput value={q} onChange={setQ} label="Search your projects" placeholder="Search your projects" className="sm:max-w-sm" />
        <FilterChips options={OWNER_FILTERS} value={filter} onChange={setFilter} label="Filter your projects" />
      </div>
      {shown.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No projects match"
          action={<Button variant="ghost" onClick={() => { setQ(""); setFilter("all"); }}>Show all</Button>}
        />
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {shown.map((p) => <OwnerProjectCard key={p.id} project={p} onChange={change} onDelete={remove} />)}
        </ul>
      )}
    </div>
  );
}
