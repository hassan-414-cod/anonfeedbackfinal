"use client";

import { Upload } from "lucide-react";
import OwnProjects from "@/components/project/OwnProjects";
import { ButtonLink } from "@/components/ui/Button";
import { Page, PageHeader, StatTiles } from "@/components/ui/Page";
import { Tabs } from "@/components/ui/Tabs";
import Gate from "@/features/auth/Gate";
import { useMyProjects } from "@/hooks/use-my-projects";
import { oneOf, useUrlState } from "@/hooks/use-url-state";
import { useAuth } from "@/lib/auth-context";
import type { Project } from "@/types";
import ReceivedRequests from "./ReceivedRequests";
import SentRequests from "./SentRequests";

type NumberKey = { [K in keyof Project]-?: Project[K] extends number | undefined ? K : never }[keyof Project];

/** My uploads and how they're doing, who asks for files, who wants to buy, and what I asked for. */
export default function DashboardView() {
  const { user } = useAuth();
  const url = useUrlState();
  const tab = oneOf(["projects", "requests", "buyers", "sent"], url.get("tab"));
  const mine = useMyProjects(user?.uid ?? null);

  if (!user) return <Gate message="Log in to see and manage your projects." />;

  const projects = mine.projects || [];
  const sum = (key: NumberKey) => projects.reduce((n, p) => n + (p[key] || 0), 0);
  const tile = (label: string, value: number) => ({ label, value: mine.projects ? value : "–" });

  return (
    <Page>
      <PageHeader
        title="Dashboard"
        intro="Your projects, how they're doing, and who wants to download or buy them."
        action={<ButtonLink href="/projects?tab=new"><Upload className="w-4 h-4" /> Upload project</ButtonLink>}
      />
      <StatTiles
        className="grid-cols-2 min-[420px]:grid-cols-3 sm:grid-cols-6 mb-8"
        stats={[
          tile("Projects", projects.length),
          tile("Views", sum("views")),
          tile("Likes", sum("upvotes")),
          tile("Comments", sum("feedback_count")),
          tile("Downloads", sum("downloads")),
          tile("For sale", projects.filter((p) => p.for_sale).length),
        ]}
      />
      <div className="mb-6">
        <Tabs
          label="Dashboard"
          value={tab}
          onChange={(id) => url.set({ tab: id === "projects" ? "" : id })}
          tabs={[
            { id: "projects", label: "My projects" },
            { id: "requests", label: "Download requests", count: sum("download_requests_pending"), alert: true },
            { id: "buyers", label: "Buyers", count: sum("buy_requests_new"), alert: true },
            { id: "sent", label: "Sent" },
          ]}
        />
      </div>
      {tab === "projects" && <OwnProjects mine={mine} />}
      {tab === "requests" && <ReceivedRequests key="download" kind="download" uid={user.uid} onAnswered={mine.reload} />}
      {tab === "buyers" && <ReceivedRequests key="buy" kind="buy" uid={user.uid} onAnswered={mine.reload} />}
      {tab === "sent" && <SentRequests uid={user.uid} />}
    </Page>
  );
}
