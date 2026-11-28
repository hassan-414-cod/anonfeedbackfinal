"use client";

import Link from "next/link";
import { Briefcase, EyeOff, Pencil, Upload, Users } from "lucide-react";
import { categoryTone, displayName, handleOf, isAnonymous, roleLine } from "@/lib/helpers";
import Avatar from "./Avatar";
import { ConnectButton, MessageButton, type ConnectionStatus } from "./PersonBits";

/** Top card of a profile: identity, role, field, bio, stats and actions. */
export default function ProfileHeader({ person, isMe }: { person: any; isMe: boolean }) {
  const handle = handleOf(person);
  const role = roleLine(person);
  const anon = isAnonymous(person);

  const stats = [
    { label: "Projects", value: person.projects_count ?? "–" },
    { label: "Connections", value: person.connections_count ?? "–" },
    { label: "Helpful reviews", value: person.reviewer_score ?? 0 },
  ];

  return (
    <div className="card p-6 sm:p-8 relative overflow-hidden">
      <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-ghost/20 blur-3xl pointer-events-none" />
      <div className="relative flex flex-col md:flex-row md:items-start gap-6">
        <Avatar handle={handle} size={96} square />

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight break-words">{displayName(person)}</h1>
            {anon && (
              <span className="chip" title="This person chose to stay anonymous">
                <EyeOff className="w-3 h-3" /> anonymous
              </span>
            )}
          </div>
          {!anon && <div className="mono text-xs text-fog mt-1">{handle}</div>}

          {role && (
            <div className="flex items-center gap-2 text-paper/90 mt-3">
              <Briefcase className="w-4 h-4 text-fog shrink-0" /> <span className="truncate">{role}</span>
            </div>
          )}
          {person.field && (
            <span className={`inline-block mt-3 mono text-[10px] uppercase tracking-wider px-2 py-1 rounded-md border ${categoryTone(person.field)}`}>
              {person.field}
            </span>
          )}
          {person.bio && <p className="text-fog mt-4 max-w-2xl">{person.bio}</p>}

          {isMe && !person.field && !person.headline && (
            <p className="text-sm text-amber-300 mt-4">
              Your profile is empty. <Link href="/profile/edit" className="underline font-bold">Add your field and designation</Link> so people know what you do.
            </p>
          )}

          <div className="flex flex-wrap gap-2 mt-6">
            {isMe ? (
              <>
                <Link href="/profile/edit" className="btn btn-ghost">
                  <Pencil className="w-4 h-4" /> Edit profile
                </Link>
                <Link href="/projects?tab=new" className="btn btn-acid">
                  <Upload className="w-4 h-4" /> Upload project
                </Link>
                <Link href="/network" className="btn btn-ghost">
                  <Users className="w-4 h-4" /> My network
                </Link>
              </>
            ) : (
              <>
                <ConnectButton handle={handle} status={(person.connection_status as ConnectionStatus) || "none"} />
                <MessageButton handle={handle} />
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-1 gap-px bg-line border border-line rounded-2xl overflow-hidden shrink-0 md:w-40">
          {stats.map((s) => (
            <div key={s.label} className="bg-ink/70 px-4 py-3 text-center md:text-left">
              <div className="text-2xl font-black">{s.value}</div>
              <div className="mono text-[10px] uppercase tracking-widest text-fog">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
