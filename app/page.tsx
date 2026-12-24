"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Download,
  EyeOff,
  Handshake,
  MessageCircle,
  Share2,
  Tag,
  Upload,
  UserRound,
  Users,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { FIELDS, displayName } from "@/lib/helpers";
import ProjectCard from "@/components/ProjectCard";

export default function HomePage() {
  const { user, userProfile, toast, openAuth } = useAuth();
  const [stats, setStats] = useState<{ users: number; projects: number; feedback: number } | null>(null);
  const [recent, setRecent] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        setStats(await api("/stats"));
      } catch (e) {
        console.error(e);
      }
      try {
        const { projects } = await api("/projects?limit=12");
        setRecent(projects);
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  const invite = async () => {
    const url = typeof window !== "undefined" ? window.location.origin : "";
    const text = "Share your project and get real feedback from real people, not AI.";
    try {
      if (navigator.share) {
        await navigator.share({ title: "Anon-Feedback", text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast("Invite link copied. Send it to a friend.", "success");
    } catch {
      toast(`Share this link: ${url}`, "info");
    }
  };

  const start = () => (user ? (window.location.href = "/projects?tab=new") : openAuth("signup"));

  const forSale = recent.filter((p) => p.for_sale).slice(0, 3);
  const latest = recent.slice(0, 6);

  const steps = [
    { icon: UserRound, title: "Make your profile", text: "Pick your field and designation. Show your name, or stay anonymous with a random handle." },
    { icon: Upload, title: "Share your project", text: "Finance model, logistics plan, design, code or a raw idea. Keep it public or hidden, and decide if people can download it." },
    { icon: MessageCircle, title: "Get real feedback", text: "People who know the field like it, comment, and tell you what works and what to fix." },
    { icon: Handshake, title: "Connect and sell", text: "Connect with people, chat one-to-one, and sell your project to someone who needs it." },
  ];

  const whyPeople = [
    { title: "Experience, not guesses", text: "An analyst who has built 50 models spots the assumption an AI happily agrees with." },
    { title: "Feedback with a reputation", text: "Helpful reviewers earn rep, so the best advice rises to the top." },
    { title: "It doesn't end at feedback", text: "The person who reviews your plan might become your partner, mentor or buyer." },
  ];

  return (
    <div className="w-full flex-grow flex flex-col px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
      {/* HERO */}
      <section className="card relative overflow-hidden p-6 sm:p-12 lg:p-16 mb-10">
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(var(--color-paper) 1px, transparent 1px), linear-gradient(90deg, var(--color-paper) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />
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
            Share a project from any field: finance, logistics, marketing, IT, design, or a raw idea. Get honest
            feedback from people who work in it, connect with them, and sell your work. Use your name, or stay anonymous.
          </p>
          <div className="flex flex-wrap gap-3">
            <button onClick={start} className="btn btn-acid h-12 px-6">
              Share a project <ArrowRight className="w-4 h-4" />
            </button>
            <Link href="/feed" className="btn btn-ghost h-12 px-6">
              Explore projects
            </Link>
            <button onClick={invite} className="btn btn-ghost h-12 px-6">
              <Share2 className="w-4 h-4" /> Invite a friend
            </button>
          </div>
        </div>

        <div className="relative mt-10 grid grid-cols-3 gap-3 max-w-xl">
          {[
            { label: "People", value: stats?.users },
            { label: "Projects", value: stats?.projects },
            { label: "Pieces of feedback", value: stats?.feedback },
          ].map((s) => (
            <div key={s.label} className="bg-ink/60 border border-line rounded-xl p-3 sm:p-4">
              <div className="text-2xl sm:text-3xl font-black text-acid mono">
                {s.value === undefined ? "—" : s.value.toLocaleString()}
              </div>
              <div className="mono text-[10px] uppercase tracking-widest text-fog">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FIELDS */}
      <section className="mb-14">
        <div className="mono text-[10px] uppercase tracking-widest text-fog mb-3">Projects from every field</div>
        <div className="flex flex-wrap gap-2">
          {FIELDS.filter((f) => f !== "Other").map((f) => (
            <Link key={f} href="/feed" className="chip hover:text-paper hover:border-fog">
              {f}
            </Link>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mb-14">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-6">How it works</h2>
        <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((s, i) => (
            <li key={s.title} className="card p-6">
              <div className="flex items-center justify-between mb-5">
                <s.icon className="w-7 h-7 text-acid" />
                <span className="mono text-sm text-fog">0{i + 1}</span>
              </div>
              <h3 className="text-lg font-bold mb-1">{s.title}</h3>
              <p className="text-fog text-sm">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* LATEST */}
      <section className="mb-14">
        <div className="flex items-end justify-between mb-5">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Latest projects</h2>
          <Link href="/feed" className="text-sm font-bold text-acid hover:underline">See all →</Link>
        </div>
        {latest.length === 0 ? (
          <div className="card border-dashed py-14 px-6 text-center">
            <EyeOff className="w-9 h-9 text-fog mx-auto mb-3" />
            <p className="font-bold mb-1">Nothing here yet.</p>
            <p className="text-fog text-sm mb-5">Be the first to share something.</p>
            <button onClick={start} className="btn btn-acid">Share the first project</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {latest.map((p) => <ProjectCard key={p.id} project={p} />)}
          </div>
        )}
      </section>

      {/* WHY PEOPLE */}
      <section className="mb-14 grid lg:grid-cols-[1fr_2fr] gap-6 items-start">
        <div>
          <Bot className="w-9 h-9 text-ghost mb-4" />
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-3">Why people, not AI?</h2>
          <p className="text-fog">AI is quick, but it has never shipped a product, run a warehouse or closed a deal. People here have.</p>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {whyPeople.map((w) => (
            <div key={w.title} className="card p-5">
              <h3 className="font-bold mb-2">{w.title}</h3>
              <p className="text-sm text-fog">{w.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FOR SALE */}
      {forSale.length > 0 && (
        <section className="mb-14">
          <div className="flex items-end justify-between mb-5">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
              <Tag className="w-6 h-6 text-acid" /> For sale
            </h2>
            <Link href="/feed" className="text-sm font-bold text-acid hover:underline">Browse all →</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {forSale.map((p) => <ProjectCard key={p.id} project={p} />)}
          </div>
        </section>
      )}

      {/* YOUR RULES */}
      <section className="mb-14 grid md:grid-cols-3 gap-4">
        <div className="card p-6">
          <EyeOff className="w-7 h-7 text-ghost mb-4" />
          <h3 className="text-lg font-bold mb-1">Your name, or none</h3>
          <p className="text-sm text-fog">Show your real name to build a reputation, or post as a random handle. Switch whenever you like.</p>
        </div>
        <div className="card p-6">
          <Download className="w-7 h-7 text-sky-300 mb-4" />
          <h3 className="text-lg font-bold mb-1">You control your work</h3>
          <p className="text-sm text-fog">Make a project public or hidden, and choose whether people can download your files.</p>
        </div>
        <div className="card p-6">
          <Users className="w-7 h-7 text-amber-300 mb-4" />
          <h3 className="text-lg font-bold mb-1">Rooms for open talk</h3>
          <p className="text-sm text-fog">Group rooms for design, code, startup ideas and more, plus one-to-one chat with anyone you meet.</p>
          <Link href="/rooms" className="mono text-xs text-amber-300 inline-flex items-center gap-1 mt-3">
            open rooms <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="card p-6 sm:p-10 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 border-acid/30">
          <div>
            <h2 className="text-2xl font-black mb-1">Your next idea deserves a second opinion.</h2>
            <p className="text-fog">Free to join. Takes a minute.</p>
          </div>
          <button onClick={() => openAuth("signup")} className="btn btn-acid h-12 px-6">
            Create an account <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      )}
    </div>
  );
}
