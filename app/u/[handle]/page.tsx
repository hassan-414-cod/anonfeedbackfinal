"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import ProfileHeader from "@/components/ProfileHeader";
import ProjectCard from "@/components/ProjectCard";

export default function PublicProfilePage() {
  const params = useParams<{ handle: string }>();
  const handle = decodeURIComponent(params.handle);
  const { userProfile } = useAuth();
  const router = useRouter();
  const [person, setPerson] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");

  useEffect(() => {
    if (userProfile?.anonymous_handle === handle) {
      router.replace("/profile");
      return;
    }
    (async () => {
      try {
        const res = await api(`/people/${encodeURIComponent(handle)}`);
        setPerson(res.person);
        setProjects(res.projects || []);
        setState("ok");
      } catch {
        setState("missing");
      }
    })();
  }, [handle, userProfile?.anonymous_handle, router]);

  if (state === "loading") {
    return (
      <div className="py-24 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-acid" />
      </div>
    );
  }
  if (state === "missing") {
    return (
      <div className="py-24 text-center px-4">
        <h1 className="text-2xl font-black mb-2">Profile not found</h1>
        <p className="text-fog mb-6">This person may have changed their handle or deleted their account.</p>
        <Link href="/network" className="btn btn-acid">Find people</Link>
      </div>
    );
  }

  const forSale = projects.filter((p) => p.for_sale);

  return (
    <div className="w-full flex-grow flex flex-col px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <ProfileHeader person={person} isMe={false} />

      {forSale.length > 0 && (
        <section>
          <h2 className="text-xl font-black mb-4">For sale</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {forSale.map((p) => <ProjectCard key={p.id} project={p} />)}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-xl font-black mb-4">Projects <span className="text-fog mono text-base">({projects.length})</span></h2>
        {projects.length === 0 ? (
          <div className="card border-dashed p-10 text-center text-fog">No public projects yet.</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
          </div>
        )}
      </section>
    </div>
  );
}
