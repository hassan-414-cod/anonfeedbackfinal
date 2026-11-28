"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Search, Users } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { FIELDS, profileHref } from "@/lib/helpers";
import Gate from "@/components/Gate";
import { ConnectButton, MessageButton, PersonLink, type ConnectionStatus } from "@/components/PersonBits";

type Tab = "discover" | "requests" | "connections";

function PersonCard({ person, status, onChange }: { person: any; status?: ConnectionStatus; onChange?: () => void }) {
  return (
    <li className="card p-5 flex flex-col gap-4">
      <PersonLink person={person} size={48} />
      {person.bio && <p className="text-sm text-fog line-clamp-2 flex-grow">{person.bio}</p>}
      <div className="flex flex-wrap items-center gap-2 mono text-[10px] uppercase tracking-widest text-fog">
        {person.field && <span className="chip">{person.field}</span>}
        <Link href={profileHref(person.handle)} className="hover:text-paper">{person.projects_count ?? 0} projects</Link>
      </div>
      <div className="flex flex-wrap gap-2 pt-4 border-t border-line">
        <ConnectButton handle={person.handle} status={status || person.connection_status || "none"} onChange={onChange} compact />
        <MessageButton handle={person.handle} className="btn btn-ghost h-9 !px-3 !text-xs" />
      </div>
    </li>
  );
}

function NetworkContent() {
  const { user } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  const tab = (["discover", "requests", "connections"].includes(params.get("tab") || "") ? params.get("tab") : "discover") as Tab;

  const [q, setQ] = useState("");
  const [field, setField] = useState("");
  const [people, setPeople] = useState<any[]>([]);
  const [mine, setMine] = useState<{ connections: any[]; incoming: any[]; outgoing: any[] }>({ connections: [], incoming: [], outgoing: [] });
  const [loading, setLoading] = useState(true);

  const loadMine = useCallback(async () => {
    if (!user) return;
    try {
      setMine(await api("/connections"));
    } catch (e) {
      console.error(e);
    }
  }, [user]);

  useEffect(() => {
    loadMine();
  }, [loadMine, tab]);

  useEffect(() => {
    if (tab !== "discover") return;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const qs = new URLSearchParams();
        if (q.trim()) qs.set("q", q.trim());
        if (field) qs.set("field", field);
        const { people } = await api(`/people?${qs}`);
        setPeople(people);
      } catch (e) {
        console.error(e);
        setPeople([]);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [q, field, tab]);

  if (!user) return <Gate message="Log in to find people in your field and connect with them." />;

  const tabs: { id: Tab; label: string; count?: number; alert?: boolean }[] = [
    { id: "discover", label: "Find people" },
    { id: "requests", label: "Requests", count: mine.incoming.length, alert: true },
    { id: "connections", label: "My connections", count: mine.connections.length },
  ];

  return (
    <div className="w-full flex-grow px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-2">Network</h1>
      <p className="text-fog mb-8 max-w-2xl">Find people in your field, connect, and ask them directly for feedback, advice or a deal.</p>

      <div className="flex gap-1 p-1 rounded-xl bg-panel border border-line w-fit mb-8 max-w-full overflow-x-auto scrollbar-hide" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => router.replace(`/network?tab=${t.id}`, { scroll: false })}
            className={`px-4 h-9 rounded-lg text-sm font-bold whitespace-nowrap flex items-center gap-2 ${tab === t.id ? "bg-acid text-on-acid" : "text-fog hover:text-paper"}`}
          >
            {t.label}
            {!!t.count && (
              <span className={`min-w-5 h-5 px-1 rounded-full text-[11px] flex items-center justify-center ${tab === t.id ? "bg-black/20" : t.alert ? "bg-alert text-white" : "bg-panel-2 text-fog"}`}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === "discover" && (
        <>
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-grow">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-fog" />
              <input value={q} onChange={(e) => setQ(e.target.value)} className="field !pl-11" placeholder="Search by name, designation or company" aria-label="Search people" />
            </div>
            <select value={field} onChange={(e) => setField(e.target.value)} className="field sm:!w-64" aria-label="Filter by field">
              <option value="">All fields</option>
              {FIELDS.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
          {loading ? (
            <div className="py-16 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-acid" /></div>
          ) : people.length === 0 ? (
            <div className="card border-dashed p-10 text-center text-fog">No one matches that yet. Try another field.</div>
          ) : (
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {people.map((p) => <PersonCard key={p.handle} person={p} />)}
            </ul>
          )}
        </>
      )}

      {tab === "requests" && (
        <div className="space-y-10">
          <section>
            <h2 className="font-black text-lg mb-4">Waiting for you</h2>
            {mine.incoming.length === 0 ? (
              <p className="text-fog text-sm">No new requests.</p>
            ) : (
              <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {mine.incoming.map((p) => <PersonCard key={p.handle} person={p} status="pending_received" onChange={loadMine} />)}
              </ul>
            )}
          </section>
          <section>
            <h2 className="font-black text-lg mb-4">You sent</h2>
            {mine.outgoing.length === 0 ? (
              <p className="text-fog text-sm">No pending requests.</p>
            ) : (
              <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {mine.outgoing.map((p) => <PersonCard key={p.handle} person={p} status="pending_sent" onChange={loadMine} />)}
              </ul>
            )}
          </section>
        </div>
      )}

      {tab === "connections" &&
        (mine.connections.length === 0 ? (
          <div className="card border-dashed py-14 px-6 text-center">
            <Users className="w-10 h-10 text-fog mx-auto mb-3" />
            <p className="text-fog mb-5">You haven&apos;t connected with anyone yet.</p>
            <button onClick={() => router.replace("/network?tab=discover")} className="btn btn-acid">Find people</button>
          </div>
        ) : (
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {mine.connections.map((p) => <PersonCard key={p.handle} person={p} status="connected" onChange={loadMine} />)}
          </ul>
        ))}
    </div>
  );
}

export default function NetworkPage() {
  return (
    <Suspense fallback={<div className="py-24 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-acid" /></div>}>
      <NetworkContent />
    </Suspense>
  );
}
