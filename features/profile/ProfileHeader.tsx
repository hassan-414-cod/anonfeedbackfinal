import Link from "next/link";
import { Briefcase, EyeOff, Pencil, Upload, Users } from "lucide-react";
import Avatar from "@/components/person/Avatar";
import { ConnectButton, MessageButton } from "@/components/person/PersonActions";
import { CategoryBadge } from "@/components/project/ProjectBadges";
import { ButtonLink } from "@/components/ui/Button";
import { displayName, handleOf, isAnonymous, roleLine } from "@/lib/person";
import type { Person } from "@/types";

/** Top card of a profile: who it is, what they do, their numbers and what you can do. */
export default function ProfileHeader({ person, isMe = false }: { person: Person; isMe?: boolean }) {
  const handle = handleOf(person);
  const role = roleLine(person);
  const hidden = isAnonymous(person);
  const stats = [
    { label: "Projects", value: person.projects_count ?? "–" },
    { label: "Connections", value: person.connections_count ?? "–" },
    { label: "Helpful reviews", value: person.reviewer_score ?? 0 },
  ];

  return (
    <section className="card p-6 sm:p-8 relative overflow-hidden mb-8">
      <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-ghost/20 blur-3xl pointer-events-none" />
      <div className="relative flex flex-col md:flex-row md:items-start gap-6">
        <Avatar handle={handle} size={96} square />
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight break-words min-w-0">{displayName(person)}</h1>
            {hidden && <span className="chip"><EyeOff className="w-3 h-3" aria-hidden /> anonymous</span>}
          </div>
          {!hidden && <div className="mono text-xs text-fog mt-1">{handle}</div>}
          {role && (
            <div className="flex items-center gap-2 text-paper/90 mt-3">
              <Briefcase className="w-4 h-4 text-fog shrink-0" aria-hidden /> <span className="break-words min-w-0">{role}</span>
            </div>
          )}
          {person.field && <div className="mt-4"><CategoryBadge category={person.field} /></div>}
          {person.bio && <p className="text-fog mt-4 max-w-2xl break-words">{person.bio}</p>}
          {isMe && !person.field && !person.headline && (
            <p className="text-sm text-amber-300 mt-4">
              Your profile is empty. <Link href="/profile/edit" className="underline font-bold">Add your field and designation</Link> so people know what you do.
            </p>
          )}
          <div className="flex flex-wrap gap-2 mt-6">
            {isMe ? (
              <>
                <ButtonLink href="/profile/edit" variant="ghost"><Pencil className="w-4 h-4" /> Edit profile</ButtonLink>
                <ButtonLink href="/projects?tab=new"><Upload className="w-4 h-4" /> Upload project</ButtonLink>
                <ButtonLink href="/network?tab=connections" variant="ghost"><Users className="w-4 h-4" /> My network</ButtonLink>
              </>
            ) : (
              <>
                <ConnectButton person={person} />
                <MessageButton person={person} />
              </>
            )}
          </div>
        </div>
        <dl className="grid grid-cols-3 md:grid-cols-1 gap-px bg-line border border-line rounded-2xl overflow-hidden shrink-0 md:w-40">
          {stats.map((s) => (
            <div key={s.label} className="bg-ink/70 px-2 sm:px-4 py-3 text-center md:text-left flex flex-col-reverse justify-end">
              <dt className="mono text-[10px] uppercase tracking-wider text-fog">{s.label}</dt>
              <dd className="text-2xl font-black">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
