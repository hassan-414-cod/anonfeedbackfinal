"use client";

import { ArrowRight, Share2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useQuery } from "@/hooks/use-query";
import { useShare } from "@/hooks/use-share";
import { useAuth } from "@/lib/auth-context";
import { displayName } from "@/lib/person";
import { SITE_NAME } from "@/lib/site";
import { getSiteStats } from "@/services/community";

const GRID = {
  backgroundImage:
    "linear-gradient(var(--color-paper) 1px, transparent 1px), linear-gradient(90deg, var(--color-paper) 1px, transparent 1px)",
  backgroundSize: "36px 36px",
};

/** Share a project: to the form, or to sign up first. */
export function StartButton({ children }: { children: React.ReactNode }) {
  const { user, openAuth } = useAuth();
  const router = useRouter();
  return (
    <Button size="lg" onClick={() => (user ? router.push("/projects?tab=new") : openAuth("signup"))}>
      {children}
    </Button>
  );
}

export function HomeHero() {
  const { userProfile } = useAuth();
  const share = useShare();
  const { data: stats } = useQuery("stats", getSiteStats);

  return (
    <section className="card relative overflow-hidden p-6 sm:p-12 lg:p-16 mb-10">
      <div className="absolute inset-0 opacity-[0.06] pointer-events-none" style={GRID} />
      <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-ghost/30 blur-3xl pointer-events-none" />
      <div className="relative max-w-3xl">
        <div className="chip mb-6">
          <span className="live-dot" />
          {userProfile ? `welcome back, ${displayName(userProfile)}` : "real people · real feedback"}
        </div>
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black leading-[1.02] tracking-tight mb-6">
          Stop asking AI.
          <br />
          <span className="text-acid">Ask people who&apos;ve done it.</span>
        </h1>
        <p className="text-fog text-base sm:text-xl max-w-2xl mb-8 leading-relaxed">
          Share a project from any field: finance, logistics, marketing, IT, design, or a raw idea. Get honest feedback from people
          who work in it, connect with them, and sell your work. Use your name, or stay anonymous.
        </p>
        <div className="flex flex-wrap gap-3">
          <StartButton>Share a project <ArrowRight className="w-4 h-4" /></StartButton>
          <ButtonLink href="/feed" variant="ghost" size="lg">Explore projects</ButtonLink>
          <Button
            variant="ghost"
            size="lg"
            onClick={() =>
              share({ title: SITE_NAME, text: "Share your project and get real feedback from real people, not AI.", url: window.location.origin })
            }
          >
            <Share2 className="w-4 h-4" /> Invite a friend
          </Button>
        </div>
      </div>

      <dl className="relative mt-10 grid grid-cols-3 gap-3 max-w-xl">
        {[
          { label: "People", value: stats?.users },
          { label: "Projects", value: stats?.projects },
          { label: "Pieces of feedback", value: stats?.feedback },
        ].map((s) => (
          <div key={s.label} className="bg-ink/60 border border-line rounded-xl p-3 sm:p-4 flex flex-col-reverse justify-end">
            <dt className="mono text-[10px] uppercase tracking-widest text-fog">{s.label}</dt>
            <dd className="text-2xl sm:text-3xl font-black text-acid mono">{s.value === undefined ? "–" : s.value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function JoinBanner() {
  const { user, openAuth, loading } = useAuth();
  if (user || loading) return null;
  return (
    <section className="card p-6 sm:p-10 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 border-acid/30">
      <div>
        <h2 className="text-2xl font-black mb-1">Your next idea deserves a second opinion.</h2>
        <p className="text-fog">Free to join. Takes a minute.</p>
      </div>
      <Button size="lg" onClick={() => openAuth("signup")}>
        Create an account <ArrowRight className="w-4 h-4" />
      </Button>
    </section>
  );
}
