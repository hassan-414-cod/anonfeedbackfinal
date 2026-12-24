"use client";

import { Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui/Feedback";
import { Page, PageHeader } from "@/components/ui/Page";
import { Tabs } from "@/components/ui/Tabs";
import { useActivity } from "@/features/activity/activity-context";
import Gate, { AnonymousNotice, isAnonymousRefusal } from "@/features/auth/Gate";
import { useQuery } from "@/hooks/use-query";
import { oneOf, useUrlState } from "@/hooks/use-url-state";
import { useAuth } from "@/lib/auth-context";
import { getConnections } from "@/services/network";
import type { ConnectionStatus, Person } from "@/types";
import FindPeople from "./FindPeople";
import PeopleGrid from "./PeopleGrid";

export default function NetworkView() {
  const { user } = useAuth();
  const url = useUrlState();
  const tab = oneOf(["discover", "requests", "connections"], url.get("tab"));
  const mine = useQuery(user && `connections:${user.uid}`, getConnections);
  const { refresh } = useActivity();

  if (!user) return <Gate message="Log in to find people in your field and connect with them." />;
  if (isAnonymousRefusal(mine.error)) return <AnonymousNotice what="Connections" />;

  const { connections = [], incoming = [], outgoing = [] } = mine.data || {};
  const changed = () => {
    mine.reload();
    refresh();
  };
  const goTo = (id: string) => url.set({ tab: id === "discover" ? "" : id });

  return (
    <Page>
      <PageHeader title="Network" intro="Find people in your field, connect, and ask them directly for feedback, advice or a deal." />
      <div className="mb-8">
        <Tabs
          label="Network"
          value={tab}
          onChange={goTo}
          tabs={[
            { id: "discover", label: "Find people" },
            { id: "requests", label: "Requests", count: incoming.length, alert: true },
            { id: "connections", label: "My connections", count: connections.length },
          ]}
        />
      </div>
      {tab === "discover" ? (
        <FindPeople onChange={changed} />
      ) : mine.loading ? (
        <ListSkeleton />
      ) : !mine.data ? (
        <ErrorState title="Couldn't load your network." onRetry={mine.reload} />
      ) : tab === "requests" ? (
        <div className="space-y-10">
          <RequestGroup title="Waiting for you" empty="No new requests." people={incoming} status="pending_received" onChange={changed} />
          <RequestGroup title="You sent" empty="No pending requests." people={outgoing} status="pending_sent" onChange={changed} />
        </div>
      ) : connections.length === 0 ? (
        <EmptyState icon={Users} title="No connections yet" action={<Button onClick={() => goTo("discover")}>Find people</Button>}>
          Connect with people whose work or feedback you value.
        </EmptyState>
      ) : (
        <PeopleGrid people={connections} status="connected" onChange={changed} />
      )}
    </Page>
  );
}

function RequestGroup({ title, empty, people, status, onChange }: { title: string; empty: string; people: Person[]; status: ConnectionStatus; onChange: () => void }) {
  return (
    <section>
      <h2 className="font-black text-lg mb-4">{title}</h2>
      {people.length ? <PeopleGrid people={people} status={status} onChange={onChange} /> : <p className="text-fog text-sm">{empty}</p>}
    </section>
  );
}
