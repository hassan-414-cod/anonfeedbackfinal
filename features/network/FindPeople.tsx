"use client";

import { useState } from "react";
import { SearchX } from "lucide-react";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui/Feedback";
import { SearchInput } from "@/components/ui/Fields";
import { useDebounced } from "@/hooks/use-debounced";
import { useQuery } from "@/hooks/use-query";
import { FIELDS } from "@/lib/constants";
import { searchPeople } from "@/services/network";
import PeopleGrid from "./PeopleGrid";

/** Search by name, designation or company, in all fields or one. */
export default function FindPeople({ onChange }: { onChange: () => void }) {
  const [q, setQ] = useState("");
  const [field, setField] = useState("");
  const term = useDebounced(q).trim();
  const { data: people, error, reload } = useQuery(`people:${field}:${term}`, () => searchPeople({ q: term, field }), { keepPrevious: true });

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <SearchInput value={q} onChange={setQ} label="Search people" placeholder="Name, designation or company" />
        <select value={field} onChange={(e) => setField(e.target.value)} className="field sm:w-64" aria-label="Filter by field">
          <option value="">All fields</option>
          {FIELDS.map((f) => <option key={f}>{f}</option>)}
        </select>
      </div>
      {error ? (
        <ErrorState title="Couldn't load people." onRetry={reload} />
      ) : !people ? (
        <ListSkeleton />
      ) : people.length === 0 ? (
        <EmptyState icon={SearchX} title="No one matches that yet">Try another word or field.</EmptyState>
      ) : (
        <PeopleGrid people={people} onChange={onChange} />
      )}
    </>
  );
}
