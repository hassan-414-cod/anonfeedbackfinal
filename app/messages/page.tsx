"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, MessageCircle, Send, ShieldAlert } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { displayName, profileHref, timeAgo } from "@/lib/helpers";
import Avatar from "@/components/Avatar";
import Gate from "@/components/Gate";
import { PersonLink } from "@/components/PersonBits";

function MessagesContent() {
  const { user, toast } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  const active = params.get("to");
  const projectId = params.get("project");

  const [convos, setConvos] = useState<any[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [thread, setThread] = useState<{ person: any; messages: any[] } | null>(null);
  const [loadingThread, setLoadingThread] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  const loadList = useCallback(async () => {
    try {
      const { conversations } = await api("/conversations");
      setConvos(conversations);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingList(false);
    }
  }, []);

  const loadThread = useCallback(async (handle: string, quiet = false) => {
    if (!quiet) setLoadingThread(true);
    try {
      setThread(await api(`/conversations/${encodeURIComponent(handle)}`));
    } catch (e: any) {
      if (!quiet) {
        toast(e?.message || "Couldn't open that conversation.", "error");
        setThread(null);
      }
    } finally {
      setLoadingThread(false);
    }
  }, [toast]);

  useEffect(() => {
    if (user) loadList();
  }, [user, loadList]);

  useEffect(() => {
    if (!user || !active) {
      setThread(null);
      return;
    }
    loadThread(active);
    const t = setInterval(() => loadThread(active, true), 5000); // until the backend offers a live stream
    return () => clearInterval(t);
  }, [user, active, loadThread]);

  // Coming from "Contact seller": start the message for them.
  useEffect(() => {
    if (!projectId || !active) return;
    (async () => {
      try {
        const { project } = await api(`/projects/${projectId}`);
        setText((t) => t || `Hi! I'm interested in buying "${project.title}". Is it still available?`);
      } catch {}
    })();
  }, [projectId, active]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [thread?.messages.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !text.trim()) return;
    setSending(true);
    try {
      const { message } = await api(`/conversations/${encodeURIComponent(active)}`, {
        json: { text: text.trim(), project_id: projectId || undefined },
      });
      setThread((t) => (t ? { ...t, messages: [...t.messages, message] } : t));
      setText("");
      if (projectId) router.replace(`/messages?to=${encodeURIComponent(active)}`, { scroll: false });
      loadList();
    } catch (err: any) {
      toast(err?.message || "Message not sent.", "error");
    } finally {
      setSending(false);
    }
  };

  if (!user) return <Gate message="Log in to message people directly." />;

  const open = (handle: string) => router.push(`/messages?to=${encodeURIComponent(handle)}`);

  return (
    <div className="w-full flex-grow px-0 sm:px-6 lg:px-8 py-0 sm:py-8 flex">
      <div className="card flex-grow flex overflow-hidden min-h-[70vh] rounded-none sm:rounded-[1.25rem]">
        {/* conversation list */}
        <aside className={`${active ? "hidden md:flex" : "flex"} w-full md:w-80 shrink-0 flex-col border-r border-line`}>
          <div className="px-5 py-4 border-b border-line">
            <h1 className="text-xl font-black">Messages</h1>
          </div>
          {loadingList ? (
            <div className="py-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-acid" /></div>
          ) : convos.length === 0 && !active ? (
            <div className="p-6 text-center text-fog text-sm">
              No conversations yet. Open someone&apos;s profile and press <span className="text-paper font-bold">Message</span>.
              <div className="mt-4"><Link href="/network" className="btn btn-acid">Find people</Link></div>
            </div>
          ) : (
            <ul className="overflow-y-auto flex-grow">
              {convos.map((c) => {
                const h = c.person.handle;
                const on = h === active;
                return (
                  <li key={h}>
                    <button
                      onClick={() => open(h)}
                      className={`w-full text-left px-5 py-4 flex items-center gap-3 border-b border-line/60 ${on ? "bg-acid/10" : "hover:bg-panel-2"}`}
                    >
                      <Avatar handle={h} size={40} />
                      <div className="min-w-0 flex-grow">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-sm truncate ${c.unread ? "font-black" : "font-bold"}`}>{displayName(c.person)}</span>
                          <span className="mono text-[10px] text-fog shrink-0">{timeAgo(c.last_message.created_at).replace(" ago", "")}</span>
                        </div>
                        <div className={`text-xs truncate ${c.unread ? "text-paper" : "text-fog"}`}>
                          {c.last_message.is_mine && "You: "}
                          {c.last_message.text}
                        </div>
                      </div>
                      {!!c.unread && <span className="w-2 h-2 rounded-full bg-acid shrink-0" aria-label="Unread" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* thread */}
        <section className={`${active ? "flex" : "hidden md:flex"} flex-grow flex-col min-w-0`}>
          {!active ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center p-8 text-fog">
              <MessageCircle className="w-10 h-10 mb-3" />
              Pick a conversation to read it.
            </div>
          ) : loadingThread && !thread ? (
            <div className="flex-grow flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-acid" /></div>
          ) : thread ? (
            <>
              <header className="px-4 sm:px-5 py-3 border-b border-line flex items-center gap-3">
                <button onClick={() => router.push("/messages")} className="md:hidden p-1 text-fog" aria-label="Back to conversations">
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <PersonLink person={thread.person} size={36} />
                <Link href={profileHref(thread.person.handle)} className="ml-auto chip hover:text-paper">view profile</Link>
              </header>

              <div className="flex-grow overflow-y-auto px-4 sm:px-6 py-5 space-y-3">
                {thread.messages.length === 0 && (
                  <p className="text-center text-fog text-sm py-8">Say hello to {displayName(thread.person)}.</p>
                )}
                {thread.messages.map((m) => (
                  <div key={m.id} className={`flex ${m.is_mine ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap break-words ${
                        m.is_mine ? "bg-acid text-on-acid rounded-br-md" : "bg-panel-2 text-paper rounded-bl-md"
                      }`}
                    >
                      {m.text}
                      <div className={`mono text-[9px] mt-1 ${m.is_mine ? "text-on-acid/60" : "text-fog"}`}>{timeAgo(m.created_at)}</div>
                    </div>
                  </div>
                ))}
                <div ref={bottom} />
              </div>

              {projectId && (
                <div className="mx-4 sm:mx-6 mb-2 flex items-start gap-2 text-xs text-amber-300">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  Agree the deal here, but never send passwords or card numbers in chat.
                </div>
              )}
              <form onSubmit={send} className="p-3 sm:p-4 border-t border-line flex gap-2">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send(e);
                    }
                  }}
                  rows={1}
                  maxLength={2000}
                  className="field resize-none min-h-11"
                  placeholder="Write a message…"
                  aria-label="Message"
                />
                <button disabled={sending || !text.trim()} className="btn btn-acid h-11 w-11 !p-0 shrink-0" aria-label="Send">
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </form>
            </>
          ) : (
            <div className="flex-grow flex items-center justify-center text-fog">Conversation not found.</div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="py-24 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-acid" /></div>}>
      <MessagesContent />
    </Suspense>
  );
}
