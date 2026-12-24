import { ButtonLink } from "@/components/ui/Button";
import { ErrorState, Loading } from "@/components/ui/Feedback";
import { Count } from "@/components/ui/Tabs";
import Avatar from "@/components/person/Avatar";
import { timeAgo } from "@/lib/format";
import { displayName, handleOf } from "@/lib/person";
import { cn } from "@/lib/utils";
import type { Conversation } from "@/types";

export default function ConversationList({
  conversations,
  failed,
  active,
  onOpen,
  onRetry,
}: {
  conversations?: Conversation[];
  failed: boolean;
  active: string;
  onOpen: (handle: string) => void;
  onRetry: () => void;
}) {
  if (!conversations) return failed ? <div className="p-4"><ErrorState onRetry={onRetry} /></div> : <Loading className="py-10" />;
  if (conversations.length === 0) {
    return (
      <div className="p-6 text-center text-fog text-sm">
        No conversations yet. Open someone&apos;s profile and press <span className="text-paper font-bold">Message</span>.
        <div className="mt-4"><ButtonLink href="/network">Find people</ButtonLink></div>
      </div>
    );
  }
  return (
    <ul className="overflow-y-auto flex-grow">
      {conversations.map((c) => {
        const handle = handleOf(c.person);
        const unread = handle === active ? 0 : c.unread;
        return (
          <li key={handle}>
            <button
              type="button"
              onClick={() => onOpen(handle)}
              aria-current={handle === active || undefined}
              className={cn("w-full text-left px-5 py-4 flex items-center gap-3 border-b border-line/60", handle === active ? "bg-acid/10" : "hover:bg-panel-2")}
            >
              <Avatar handle={handle} size={40} />
              <span className="min-w-0 flex-grow">
                <span className="flex items-center justify-between gap-2">
                  <span className={cn("text-sm truncate", unread ? "font-black" : "font-bold")}>{displayName(c.person)}</span>
                  <span className="mono text-[10px] text-fog shrink-0">{timeAgo(c.last_message.created_at).replace(" ago", "").replace("about ", "")}</span>
                </span>
                <span className={cn("block text-xs truncate", unread ? "text-paper" : "text-fog")}>
                  {c.last_message.is_mine && "You: "}{c.last_message.text}
                </span>
              </span>
              <Count value={unread} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
