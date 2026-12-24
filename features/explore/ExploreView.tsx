"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { EyeOff, Tag } from "lucide-react";
import { ProjectGrid } from "@/components/project/ProjectCard";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/ui/Feedback";
import { SearchInput } from "@/components/ui/Fields";
import { Page, PageHeader } from "@/components/ui/Page";
import { useDebounced } from "@/hooks/use-debounced";
import { useQuery } from "@/hooks/use-query";
import { oneOf, useUrlState } from "@/hooks/use-url-state";
import { CATEGORIES } from "@/lib/constants";
import { filterProjects, SORTS, type Sort } from "@/lib/filter-projects";
import { plural } from "@/lib/format";
import { listProjects } from "@/services/projects";

const PAGE_SIZE = 12;

export default function ExploreView() {
  const url = useUrlState();
  const field = oneOf(["", ...CATEGORIES], url.get("field"));
  const saleOnly = url.get("sale") === "1";
  const sort = oneOf<Sort>(["newest", "popular", "discussed"], url.get("sort"));

  // Typing is instant here; the address follows a moment later. If the address changes by itself
  // (back button, a link to Explore) the box follows it.
  const { set } = url;
  const inUrl = url.get("q");
  const [q, setQ] = useState(inUrl);
  const settled = useDebounced(q).trim();
  const written = useRef(inUrl);
  useEffect(() => {
    written.current = settled;
    set({ q: settled });
  }, [settled, set]);
  useEffect(() => {
    if (inUrl !== written.current) setQ(inUrl);
  }, [inUrl]);

  const { data: projects, error, loading, reload } = useQuery("projects", () => listProjects());
  const found = useMemo(() => filterProjects(projects || [], { q, field, saleOnly, sort }), [projects, q, field, saleOnly, sort]);

  const [shown, setShown] = useState(PAGE_SIZE);
  useEffect(() => setShown(PAGE_SIZE), [q, field, saleOnly, sort]);

  const isFiltered = !!q.trim() || !!field || saleOnly;
  const clear = () => {
    setQ("");
    set({ q: "", field: "", sale: "" });
  };

  return (
    <Page>
      <PageHeader title="Explore projects" intro="Work from every field, waiting for your honest take. Some of it is for sale." />

      <div className="grid sm:grid-cols-3 lg:flex gap-3 mb-5">
        <SearchInput value={q} onChange={setQ} label="Search projects" placeholder="Search projects, fields, people…" className="sm:col-span-3 lg:max-w-md" />
        <select aria-label="Filter by field" value={field} onChange={(e) => set({ field: e.target.value })} className="field lg:w-60">
          <option value="">All fields</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Sort projects" value={sort} onChange={(e) => set({ sort: e.target.value === "newest" ? "" : e.target.value })} className="field lg:w-48">
          {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <Button variant={saleOnly ? "acid" : "ghost"} aria-pressed={saleOnly} onClick={() => set({ sale: saleOnly ? "" : "1" })}>
          <Tag className="w-4 h-4" /> For sale only
        </Button>
      </div>

      {!loading && !error && projects && projects.length > 0 && (
        <div className="flex items-center gap-3 mb-5 text-sm text-fog" aria-live="polite">
          {plural(found.length, "project")}
          {isFiltered && (
            <button type="button" onClick={clear} className="font-bold text-acid hover:underline">Clear filters</button>
          )}
        </div>
      )}

      {loading ? (
        <CardGridSkeleton />
      ) : error && !projects ? (
        <ErrorState title="Couldn't load the projects." onRetry={reload} />
      ) : found.length === 0 ? (
        isFiltered ? (
          <EmptyState icon={EyeOff} title="No projects match" action={<Button variant="ghost" onClick={clear}>Clear filters</Button>}>
            Try another word or field.
          </EmptyState>
        ) : (
          <EmptyState icon={EyeOff} title="Nothing here yet" action={<ButtonLink href="/projects?tab=new">Upload a project</ButtonLink>}>
            Nobody has posted yet. Be the first.
          </EmptyState>
        )
      ) : (
        <>
          <ProjectGrid projects={found.slice(0, shown)} />
          {found.length > shown && (
            <Button variant="ghost" onClick={() => setShown((n) => n + PAGE_SIZE)} className="self-center mt-8">
              Show more ({found.length - shown} left)
            </Button>
          )}
        </>
      )}
    </Page>
  );
}
