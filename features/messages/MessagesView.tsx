"use client";

import { useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { useActivity } from "@/features/activity/activity-context";
import Gate, { AnonymousNotice, isAnonymousRefusal } from "@/features/auth/Gate";
import { useQuery } from "@/hooks/use-query";
import { useAuth } from "@/lib/auth-context";
import { messageHref } from "@/lib/person";
import { cn } from "@/lib/utils";
import { listConversations } from "@/services/messages";
import ConversationList from "./ConversationList";
import ThreadPane from "./ThreadPane";

/** Conversations on the left, the open one on the right; one at a time on phones. */
export default function MessagesView() {
  const { user } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  const { refresh } = useActivity();
  const active = params.get("to") || "";
  const projectId = params.get("project") || "";
  const { data: conversations, error, reload } = useQuery(user && `conversations:${user.uid}`, listConversations, { every: 20_000 });

  const read = useCallback(() => {
    reload();
    refresh();
  }, [reload, refresh]);

  if (!user) return <Gate message="Log in to message people directly." />;
  if (isAnonymousRefusal(error)) return <AnonymousNotice what="Direct messages" />;

  return (
    <div className="w-full flex-grow sm:px-6 lg:px-8 sm:py-8 flex">
      <div className="card flex-grow flex overflow-hidden h-[calc(100dvh-4rem-var(--strip,0rem))] sm:h-[calc(100dvh-9rem)] min-h-96 rounded-none border-x-0 sm:border-x sm:rounded-[1.25rem]">
        <aside className={cn("w-full md:w-80 shrink-0 flex-col md:border-r border-line", active ? "hidden md:flex" : "flex")}>
          <h1 className="px-5 py-4 border-b border-line text-xl font-black">Messages</h1>
          <ConversationList
            conversations={conversations}
            failed={!!error}
            active={active}
            onOpen={(handle) => router.push(messageHref(handle))}
            onRetry={reload}
          />
        </aside>
        <section aria-label="Conversation" className={cn("flex-grow flex-col min-w-0", active ? "flex" : "hidden md:flex")}>
          {active ? (
            <ThreadPane
              key={active}
              handle={active}
              projectId={projectId}
              onBack={() => router.push("/messages")}
              onRead={read}
              onSent={() => {
                reload();
                if (projectId) router.replace(messageHref(active), { scroll: false });
              }}
            />
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-center p-8 text-fog">
              <MessageCircle className="w-10 h-10 mb-3" aria-hidden />
              Pick a conversation to read it.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
