"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, MessageSquare, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ErrorState, ListSkeleton } from "@/components/ui/Feedback";
import { Page, PageHeader } from "@/components/ui/Page";
import { useQuery } from "@/hooks/use-query";
import { useAuth } from "@/lib/auth-context";
import { DEFAULT_ROOMS } from "@/lib/constants";
import { plural, timeAgo, toMillis } from "@/lib/format";
import { listRooms } from "@/services/rooms";
import type { Room } from "@/types";
import CreateRoomDialog from "./CreateRoomDialog";

const place = (r: Room) => {
  const at = DEFAULT_ROOMS.findIndex((d) => d.id === r.id);
  return at < 0 ? DEFAULT_ROOMS.length : at;
};
const lastActive = (r: Room) => toMillis(r.last_message_at || r.created_at);

/** The standing rooms first, then the most recently active. */
const inOrder = (rooms: Room[]) => [...rooms].sort((a, b) => place(a) - place(b) || lastActive(b) - lastActive(a));

export default function RoomsView() {
  const { user, loading: checking, openAuth } = useAuth();
  const params = useSearchParams();
  const { data: rooms, loading, reload } = useQuery("rooms", listRooms);
  const [creating, setCreating] = useState(false);

  // /rooms?new=1&topic=… opens the form.
  const asked = params.get("new") === "1";
  useEffect(() => {
    if (!asked || checking) return;
    if (user) setCreating(true);
    else openAuth("signup");
  }, [asked, checking, user, openAuth]);

  return (
    <Page>
      <PageHeader
        eyebrow={<><span className="live-dot" /> live rooms</>}
        title="Anonymous chat rooms"
        intro="Talk shop with other masks. You always appear as your handle here, never your name."
        action={<Button onClick={() => (user ? setCreating(true) : openAuth("signup"))}><PlusCircle className="w-4 h-4" /> Create room</Button>}
      />
      {loading ? (
        <ListSkeleton />
      ) : !rooms ? (
        <ErrorState title="Couldn't load the rooms." onRetry={reload} />
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {inOrder(rooms).map((r) => (
            <li key={r.id} className="min-w-0">
              <Link href={`/rooms/${r.id}`} className="group card p-5 flex items-center gap-4 h-full hover:border-acid/60 transition-colors">
                <span className="w-12 h-12 rounded-xl bg-panel-2 flex items-center justify-center text-fog group-hover:bg-acid group-hover:text-on-acid transition-colors shrink-0">
                  <MessageSquare className="w-6 h-6" aria-hidden />
                </span>
                <span className="min-w-0 flex-grow">
                  <span className="block font-bold truncate">{r.name}</span>
                  <span className="block text-xs text-fog truncate">{r.description || r.topic}</span>
                  <span className="block mono text-[10px] text-fog mt-1">
                    {plural(r.message_count || 0, "message")}
                    {r.last_message_at && ` · last ${timeAgo(r.last_message_at)}`}
                  </span>
                </span>
                <ArrowRight className="w-4 h-4 text-fog group-hover:text-acid shrink-0" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {creating && <CreateRoomDialog initialTopic={params.get("topic") || undefined} onClose={() => setCreating(false)} />}
    </Page>
  );
}
