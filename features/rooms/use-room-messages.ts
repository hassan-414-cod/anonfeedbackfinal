import { useCallback, useEffect, useState } from "react";
import { listRoomMessages } from "@/services/rooms";
import type { RoomMessage } from "@/types";

const EVERY = 3000;

const join = (list: RoomMessage[], more: RoomMessage[]) => {
  const have = new Set(list.map((m) => m.id));
  const fresh = more.filter((m) => !have.has(m.id));
  return fresh.length ? [...list, ...fresh] : list;
};

/** A room's messages: all of them once, then only the new ones every few seconds. */
export function useRoomMessages(roomId: string, viewer: string | null) {
  const [messages, setMessages] = useState<RoomMessage[]>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!viewer) return;
    let stopped = false;
    let last: string | undefined;
    let timer: ReturnType<typeof setTimeout>;
    setMessages(undefined);
    setFailed(false);

    const poll = async () => {
      try {
        if (last === undefined || document.visibilityState === "visible") {
          const next = await listRoomMessages(roomId, last);
          if (stopped) return;
          if (next.length) last = next[next.length - 1].id;
          setMessages((list) => join(list || [], next));
          setFailed(false);
        }
      } catch {
        if (!stopped) setFailed(true);
      }
      if (!stopped) timer = setTimeout(poll, EVERY);
    };
    poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [roomId, viewer]);

  const add = useCallback((m: RoomMessage) => setMessages((list) => join(list || [], [m])), []);
  return { messages, failed, add };
}
