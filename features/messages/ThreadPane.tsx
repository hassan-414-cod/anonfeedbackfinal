"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Flag, ShieldAlert } from "lucide-react";
import Composer from "@/components/chat/Composer";
import { Bubble, MessageList } from "@/components/chat/MessageList";
import PersonLink from "@/components/person/PersonLink";
import ReportDialog from "@/components/ReportDialog";
import { ErrorState, Loading } from "@/components/ui/Feedback";
import { useQuery } from "@/hooks/use-query";
import { timeAgo } from "@/lib/format";
import { displayName, isMasked } from "@/lib/person";
import { cn } from "@/lib/utils";
import { getThread, sendMessage } from "@/services/messages";
import { getProject } from "@/services/projects";

/** One conversation. `projectId` is set when it starts from a project that is for sale. */
export default function ThreadPane({
  handle,
  projectId,
  onBack,
  onRead,
  onSent,
}: {
  handle: string;
  projectId: string;
  onBack: () => void;
  /** Their messages were just marked as read. */
  onRead: () => void;
  onSent: () => void;
}) {
  // Asked again every few seconds until the backend offers a live stream.
  const { data: thread, error, loading, reload, setData } = useQuery(`thread:${handle}`, () => getThread(handle), { every: 5000 });
  const project = useQuery(projectId ? `about:${projectId}` : null, () => getProject(projectId));
  const [reported, setReported] = useState<string | null>(null);

  const last = thread?.messages[thread.messages.length - 1];
  const theirs = last && !last.is_mine ? last.id : undefined;
  useEffect(() => {
    if (theirs) onRead();
  }, [theirs, onRead]);

  const back = (
    <button type="button" onClick={onBack} className="md:hidden p-2 -ml-2 text-fog hover:text-paper" aria-label="Back to conversations">
      <ArrowLeft className="w-5 h-5" />
    </button>
  );
  if (loading) return <Loading label="Loading conversation" className="flex-grow items-center" />;
  if (!thread) {
    return (
      <div className="p-4 flex-grow">
        {back}
        <ErrorState title={error?.status === 404 ? "Conversation not found." : "Couldn't open this conversation."} message={error?.message} onRetry={reload} />
      </div>
    );
  }

  const send = async (text: string) => {
    const message = await sendMessage(handle, text, projectId || undefined);
    setData((t) => ({ ...t, messages: t.messages.some((m) => m.id === message.id) ? t.messages : [...t.messages, message] }));
    onSent();
  };

  return (
    <>
      <header className="px-4 sm:px-5 py-3 border-b border-line flex items-center gap-2">
        {back}
        <PersonLink person={thread.person} size={36} />
      </header>
      <MessageList lastId={last?.id} lastIsMine={last?.is_mine}>
        {thread.messages.length === 0 && <p className="text-center text-fog text-sm py-8">Say hello to {displayName(thread.person)}.</p>}
        {thread.messages.map((m) => (
          <div key={m.id} className={cn("group flex items-center gap-1", m.is_mine && "flex-row-reverse")}>
            <div className={cn("max-w-[80%] flex flex-col gap-1", m.is_mine && "items-end")}>
              <Bubble mine={m.is_mine}>{m.text}</Bubble>
              <span className="mono text-[10px] text-fog px-1">{timeAgo(m.created_at)}</span>
            </div>
            {!m.is_mine && (
              <button
                type="button"
                onClick={() => setReported(m.id)}
                aria-label="Report this message"
                className="p-2 text-fog hover:text-alert md:opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
              >
                <Flag className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
      </MessageList>
      {projectId && (
        <p className="mx-4 sm:mx-6 mb-3 flex items-start gap-2 text-xs text-amber-300">
          <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden />
          Agree the deal here, but never send passwords or card numbers in chat.
        </p>
      )}
      {!isMasked(thread.person) && (
        <Composer
          key={handle}
          onSend={send}
          placeholder="Write a message…"
          maxLength={2000}
          initial={project.data ? `Hi! I'm interested in buying "${project.data.title}". Is it still available?` : ""}
        />
      )}
      {reported && <ReportDialog target={{ type: "direct_message", id: reported }} onClose={() => setReported(null)} />}
    </>
  );
}
