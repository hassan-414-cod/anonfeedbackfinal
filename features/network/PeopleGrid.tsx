import Link from "next/link";
import { ConnectButton, MessageButton } from "@/components/person/PersonActions";
import PersonLink from "@/components/person/PersonLink";
import { plural } from "@/lib/format";
import { handleOf, profileHref } from "@/lib/person";
import type { ConnectionStatus, Person } from "@/types";

interface Props {
  status?: ConnectionStatus;
  onChange?: () => void;
}

function PersonCard({ person, status, onChange }: Props & { person: Person }) {
  return (
    <li className="card p-5 flex flex-col gap-4 min-w-0">
      <PersonLink person={person} size={48} />
      <p className="text-sm text-fog line-clamp-2 flex-grow break-words">{person.bio}</p>
      <div className="flex flex-wrap items-center gap-2 mono text-[10px] uppercase tracking-widest text-fog">
        {person.field && <span className="chip">{person.field}</span>}
        <Link href={profileHref(handleOf(person))} className="hover:text-paper">{plural(person.projects_count ?? 0, "project")}</Link>
      </div>
      <div className="flex flex-wrap gap-2 pt-4 border-t border-line">
        <ConnectButton person={person} status={status} onChange={onChange} size="sm" />
        <MessageButton person={person} size="sm" />
      </div>
    </li>
  );
}

export default function PeopleGrid({ people, ...card }: Props & { people: Person[] }) {
  return (
    <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {people.map((p) => <PersonCard key={handleOf(p)} person={p} {...card} />)}
    </ul>
  );
}
