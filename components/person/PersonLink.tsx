import Link from "next/link";
import { EyeOff } from "lucide-react";
import { MODULES } from "@/lib/features";
import { displayName, handleOf, isAnonymous, isMasked, profileHref, roleLine } from "@/lib/person";
import { cn } from "@/lib/utils";
import type { Person } from "@/types";
import Avatar from "./Avatar";

/** Avatar, name and role, linking to the person's profile when they have one to open. */
export default function PersonLink({
  person,
  size = 32,
  showRole = true,
  className,
}: {
  person?: Person | null;
  size?: number;
  showRole?: boolean;
  className?: string;
}) {
  const handle = handleOf(person);
  if (!handle) return null;
  const role = showRole && (roleLine(person) || person?.field);
  const look = cn("flex items-center gap-2.5 min-w-0", className);
  const body = (
    <>
      <Avatar handle={handle} size={size} />
      <div className="min-w-0 leading-tight">
        <div className="text-sm font-bold truncate group-hover/person:text-acid flex items-center gap-1.5">
          <span className="truncate">{displayName(person)}</span>
          {isAnonymous(person) && <EyeOff className="w-3 h-3 text-fog shrink-0" aria-label="Anonymous" />}
        </div>
        {role && <div className="text-xs text-fog truncate">{role}</div>}
      </div>
    </>
  );
  if (!MODULES.profiles || isMasked(person)) return <div className={look}>{body}</div>;
  return (
    <Link href={profileHref(handle)} className={cn("group/person", look)}>
      {body}
    </Link>
  );
}
