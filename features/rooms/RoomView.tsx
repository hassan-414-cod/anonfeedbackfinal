"use client";

import { useEffect, useState } from "react";
import { Flag } from "lucide-react";
import Composer from "@/components/chat/Composer";
import { Bubble, MessageList } from "@/components/chat/MessageList";
import Avatar from "@/components/person/Avatar";
import ReportDialog from "@/components/ReportDialog";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Loading, PageMessage } from "@/components/ui/Feedback";
import { BackLink } from "@/components/ui/Page";
import { useQuery } from "@/hooks/use-query";
import { useAuth } from "@/lib/auth-context";
import { DEFAULT_ROOMS } from "@/lib/constants";
import { clockTime } from "@/lib/format";
import { handleOf } from "@/lib/person";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";
import { getRoom, sendRoomMessage } from "@/services/rooms";
import { useRoomMessages } from "./use-room-messages";

export default function RoomView({ id }: { id: string }) {
  const { user, userProfile, viewer, openAuth } = useAuth();
  const { data, error } = useQuery(`room:${id}`, () => getRoom(id));
  const { messages, failed, add } = useRoomMessages(id, viewer);
  const [reported, setReported] = useState<string | null>(null);
  const room = data || DEFAULT_ROOMS.find((r) => r.id === id);

  useEffect(() => {
    if (room?.name) document.title = `${room.name} · ${SITE_NAME}`;
  }, [room?.name]);

  if (error?.status === 404) {
    return (
      <PageMessage code="404" title="Room not found" action={<ButtonLink href="/rooms">All rooms</ButtonLink>}>
        It may never have existed. Or it vanished.
      </PageMessage>
    );
  }

  const last = messages?.[messages.length - 1];
  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col h-[calc(100dvh-4rem-var(--strip,0rem))] min-h-[28rem]">
      <BackLink href="/rooms">All rooms</BackLink>
      <div className="-mt-2 mb-4">
        <h1 className="text-xl sm:text-2xl font-black truncate">{room?.name || "…"}</h1>
        <p className="text-sm text-fog truncate">{room?.description || room?.topic}</p>
      </div>
      <div className="card flex-grow flex flex-col overflow-hidden min-h-0">
        {!messages ? (
          failed ? (
            <p className="flex-grow flex items-center justify-center text-fog text-sm p-8 text-center">Couldn&apos;t load the messages. Trying again…</p>
          ) : (
            <Loading label="Loading messages" className="flex-grow items-center" />
          )
        ) : (
          <MessageList lastId={last?.id} lastIsMine={last?.is_mine}>
            {messages.length === 0 && (
              <div className="m-auto text-center text-fog py-12">
                <p className="font-bold text-paper mb-1">It&apos;s quiet in here.</p>
                <p className="text-sm">Say something. Nobody sees your name.</p>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={cn("group flex gap-3", m.is_mine && "flex-row-reverse")}>
                <Avatar handle={m.author_handle} size={32} />
                <div className={cn("max-w-[80%] min-w-0 flex flex-col gap-1", m.is_mine && "items-end")}>
                  <span className="mono text-[10px] text-fog">{m.author_handle}{m.created_at && ` · ${clockTime(m.created_at)}`}</span>
                  <Bubble mine={m.is_mine}>{m.text}</Bubble>
                </div>
                {!m.is_mine && (
                  <button
                    type="button"
                    onClick={() => (user ? setReported(m.id) : openAuth("login"))}
                    aria-label="Report this message"
                    className="self-center text-fog hover:text-alert p-2 md:opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </MessageList>
        )}
        {messages && failed && <p role="status" className="px-4 py-2 text-xs text-amber-300 border-t border-line">Connection lost. Trying again…</p>}
        {user ? (
          <Composer
            onSend={async (text) => add(await sendRoomMessage(id, text))}
            placeholder={`Message as ${handleOf(userProfile) || "…"}`}
            maxLength={500}
          />
        ) : (
          <div className="border-t border-line p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-sm text-fog">Join to talk. You can read along for free.</span>
            <Button onClick={() => openAuth("signup")}>Join the conversation</Button>
          </div>
        )}
      </div>
      {reported && <ReportDialog target={{ type: "message", id: reported }} onClose={() => setReported(null)} />}
    </div>
  );
}
