"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useQuery } from "@/hooks/use-query";
import { useAuth } from "@/lib/auth-context";
import { formatPrice, plural } from "@/lib/format";
import { displayName, handleOf, messageHref } from "@/lib/person";
import { getMyProjects } from "@/services/account";
import { listConversations } from "@/services/messages";
import { getConnections } from "@/services/network";
import { listReceived } from "@/services/requests";
import type { Person, Project } from "@/types";

export type ActivityKind = "connection" | "message" | "download" | "offer" | "feedback";

export interface ActivityItem {
  id: string;
  kind: ActivityKind;
  person?: Person | null;
  text: string;
  detail?: string;
  href: string;
  created_at?: string;
}

interface Activity {
  items: ActivityItem[];
  unreadMessages: number;
}

const EMPTY: Activity = { items: [], unreadMessages: 0 };

/* How many comments of each project I had already seen, kept in this browser. */
const SEEN = "af_seen_feedback";
function readSeen(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(SEEN) || "{}");
  } catch {
    return {};
  }
}
function saveSeen(seen: Record<string, number>) {
  try {
    localStorage.setItem(SEEN, JSON.stringify(seen));
  } catch {
    /* storage unavailable: new comments just aren't announced */
  }
}

function newComments(projects: Project[]): ActivityItem[] {
  const seen = readSeen();
  const items: ActivityItem[] = [];
  for (const p of projects) {
    const count = p.feedback_count || 0;
    if (seen[p.id] === undefined) seen[p.id] = count; // first time here: start counting from now
    const fresh = count - seen[p.id];
    if (fresh > 0) {
      items.push({ id: `feedback:${p.id}`, kind: "feedback", text: `${plural(fresh, "new comment")} on "${p.title}"`, href: `/project/${p.id}#feedback` });
    }
  }
  saveSeen(seen);
  return items;
}

/** Put together from the lists the app already has, so the server needs nothing new for it. */
const SOURCES: Record<string, () => Promise<Partial<Activity>>> = {
  connections: async () => ({
    items: (await getConnections()).incoming.map((person) => ({
      id: `connection:${handleOf(person)}`,
      kind: "connection",
      person,
      text: `${displayName(person)} wants to connect`,
      href: "/network?tab=requests",
    })),
  }),
  messages: async () => {
    const unread = (await listConversations()).filter((c) => c.unread);
    return {
      unreadMessages: unread.reduce((n, c) => n + c.unread, 0),
      items: unread.map((c) => ({
        id: `message:${handleOf(c.person)}`,
        kind: "message",
        person: c.person,
        text: `${plural(c.unread, "new message")} from ${displayName(c.person)}`,
        detail: c.last_message.text,
        href: messageHref(handleOf(c.person)),
        created_at: c.last_message.created_at,
      })),
    };
  },
  downloads: async () => ({
    items: (await listReceived("download"))
      .filter((r) => r.status === "pending")
      .map((r) => ({
        id: `download:${r.id}`,
        kind: "download",
        person: r.person,
        text: `${displayName(r.person) || "Someone"} asks to download "${r.project?.title}"`,
        detail: r.message,
        href: "/dashboard?tab=requests",
        created_at: r.created_at,
      })),
  }),
  offers: async () => ({
    items: (await listReceived("buy"))
      .filter((r) => r.status === "new")
      .map((r) => ({
        id: `offer:${r.id}`,
        kind: "offer",
        person: r.person,
        text: `${displayName(r.person) || "Someone"} wants to buy "${r.project?.title}"${r.offer != null ? ` for ${formatPrice(r.offer, r.currency)}` : ""}`,
        detail: r.message,
        href: "/dashboard?tab=buyers",
        created_at: r.created_at,
      })),
  }),
  feedback: async () => ({ items: newComments(await getMyProjects()) }),
};

/** Lists the server refused (anonymous login) or doesn't have yet: not asked again this visit. */
const refused = new Set<string>();

async function loadActivity(uid: string): Promise<Activity> {
  const names = Object.keys(SOURCES).filter((name) => !refused.has(`${uid}:${name}`));
  const results = await Promise.allSettled(names.map((name) => SOURCES[name]()));
  const all: Activity = { items: [], unreadMessages: 0 };
  results.forEach((r, i) => {
    if (r.status === "rejected") {
      if ([403, 404].includes((r.reason as { status?: number })?.status || 0)) refused.add(`${uid}:${names[i]}`);
      return;
    }
    all.items.push(...(r.value.items || []));
    all.unreadMessages += r.value.unreadMessages || 0;
  });
  // Newest first; the ones without a time (connection requests, comments) on top.
  const time = (x: ActivityItem) => (x.created_at ? +new Date(x.created_at) : Number.MAX_SAFE_INTEGER);
  all.items.sort((a, b) => time(b) - time(a));
  return all;
}

const ActivityContext = createContext<Activity & { loading: boolean; refresh: () => void; markFeedbackSeen: (projectId: string, count: number) => void }>({
  ...EMPTY,
  loading: false,
  refresh: () => {},
  markFeedbackSeen: () => {},
});

/** What is waiting for me: the navbar's badges and the notifications page. Checked every minute. */
export function ActivityProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const uid = user?.uid;
  const { data, loading, reload } = useQuery(uid ? `activity:${uid}` : null, () => loadActivity(uid!), { every: 60_000 });

  const markFeedbackSeen = useCallback(
    (projectId: string, count: number) => {
      const seen = readSeen();
      if (seen[projectId] === count) return;
      saveSeen({ ...seen, [projectId]: count });
      reload();
    },
    [reload],
  );

  const value = useMemo(
    () => ({ ...(data || EMPTY), loading: !!uid && loading, refresh: reload, markFeedbackSeen }),
    [data, uid, loading, reload, markFeedbackSeen],
  );
  return <ActivityContext.Provider value={value}>{children}</ActivityContext.Provider>;
}

export const useActivity = () => useContext(ActivityContext);
