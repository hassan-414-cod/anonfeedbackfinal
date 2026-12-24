"use client";

import Link from "next/link";
import { Bell, Download, MessageCircle, MessageSquare, Tag, UserPlus, type LucideIcon } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ListSkeleton } from "@/components/ui/Feedback";
import { Page, PageHeader } from "@/components/ui/Page";
import Gate from "@/features/auth/Gate";
import { useAuth } from "@/lib/auth-context";
import { timeAgo } from "@/lib/format";
import { useActivity, type ActivityKind } from "./activity-context";

const ICON: Record<ActivityKind, LucideIcon> = {
  connection: UserPlus,
  message: MessageCircle,
  download: Download,
  offer: Tag,
  feedback: MessageSquare,
};

export default function NotificationsView() {
  const { user } = useAuth();
  const { items, loading } = useActivity();
  if (!user) return <Gate message="Log in to see what's waiting for you." />;

  return (
    <Page narrow>
      <PageHeader title="Notifications" intro="Messages, requests, offers and comments waiting for you. They leave this list once you've dealt with them." />
      {loading ? (
        <ListSkeleton />
      ) : items.length === 0 ? (
        <EmptyState icon={Bell} title="You're all caught up" action={<ButtonLink href="/feed" variant="ghost">Explore projects</ButtonLink>}>
          New messages, connection requests, offers and comments on your projects show up here.
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            const Icon = ICON[item.kind];
            return (
              <li key={item.id}>
                <Link href={item.href} className="card p-4 sm:p-5 flex items-start gap-4 hover:border-acid/60 transition-colors">
                  <span className="w-10 h-10 rounded-xl bg-acid/10 text-acid flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-grow">
                    <span className="block font-bold break-words">{item.text}</span>
                    {item.detail && <span className="block text-sm text-fog line-clamp-2 break-words mt-0.5">{item.detail}</span>}
                    {item.created_at && <span className="block mono text-[11px] text-fog mt-1">{timeAgo(item.created_at)}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Page>
  );
}
