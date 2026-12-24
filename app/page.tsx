import Link from "next/link";
import { ArrowRight, Bot, Download, EyeOff, Handshake, MessageCircle, Upload, UserRound, Users } from "lucide-react";
import { HomeHero, JoinBanner } from "@/features/home/HomeHero";
import HomeProjects from "@/features/home/HomeProjects";
import { FIELDS } from "@/lib/constants";

const STEPS = [
  { icon: UserRound, title: "Make your profile", text: "Pick your field and designation. Show your name, or stay anonymous with a random handle." },
  { icon: Upload, title: "Share your project", text: "Finance model, logistics plan, design, code or a raw idea. Keep it public or hidden, and decide if people can download it." },
  { icon: MessageCircle, title: "Get real feedback", text: "People who know the field like it, comment, and tell you what works and what to fix." },
  { icon: Handshake, title: "Connect and sell", text: "Connect with people, chat one-to-one, and sell your project to someone who needs it." },
];

const WHY_PEOPLE = [
  { title: "Experience, not guesses", text: "An analyst who has built 50 models spots the assumption an AI happily agrees with." },
  { title: "Feedback with a reputation", text: "Helpful reviewers earn rep, so the best advice rises to the top." },
  { title: "It doesn't end at feedback", text: "The person who reviews your plan might become your partner, mentor or buyer." },
];

export default function HomePage() {
  return (
    <div className="w-full flex-grow flex flex-col px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
      <HomeHero />

      <section className="mb-14">
        <h2 className="mono text-[10px] uppercase tracking-widest text-fog mb-3">Projects from every field</h2>
        <div className="flex flex-wrap gap-2">
          {FIELDS.filter((f) => f !== "Other").map((f) => (
            <Link key={f} href={`/feed?field=${encodeURIComponent(f)}`} className="chip hover:text-paper hover:border-fog">{f}</Link>
          ))}
        </div>
      </section>

      <section className="mb-14">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-6">How it works</h2>
        <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card p-6">
              <div className="flex items-center justify-between mb-5">
                <s.icon className="w-7 h-7 text-acid" aria-hidden />
                <span className="mono text-sm text-fog">0{i + 1}</span>
              </div>
              <h3 className="text-lg font-bold mb-1">{s.title}</h3>
              <p className="text-fog text-sm">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <HomeProjects
        between={
          <section className="mb-14 grid lg:grid-cols-[1fr_2fr] gap-6 items-start">
            <div>
              <Bot className="w-9 h-9 text-ghost mb-4" aria-hidden />
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-3">Why people, not AI?</h2>
              <p className="text-fog">AI is quick, but it has never shipped a product, run a warehouse or closed a deal. People here have.</p>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {WHY_PEOPLE.map((w) => (
                <div key={w.title} className="card p-5">
                  <h3 className="font-bold mb-2">{w.title}</h3>
                  <p className="text-sm text-fog">{w.text}</p>
                </div>
              ))}
            </div>
          </section>
        }
      />

      <section className="mb-14 grid md:grid-cols-3 gap-4">
        <div className="card p-6">
          <EyeOff className="w-7 h-7 text-ghost mb-4" aria-hidden />
          <h3 className="text-lg font-bold mb-1">Your name, or none</h3>
          <p className="text-sm text-fog">Show your real name to build a reputation, or post as a random handle. Switch whenever you like.</p>
        </div>
        <div className="card p-6">
          <Download className="w-7 h-7 text-sky-300 mb-4" aria-hidden />
          <h3 className="text-lg font-bold mb-1">You control your work</h3>
          <p className="text-sm text-fog">Make a project public or hidden, and choose whether people can download your files.</p>
        </div>
        <div className="card p-6">
          <Users className="w-7 h-7 text-amber-300 mb-4" aria-hidden />
          <h3 className="text-lg font-bold mb-1">Rooms for open talk</h3>
          <p className="text-sm text-fog">Group rooms for design, code, startup ideas and more, plus one-to-one chat with anyone you meet.</p>
          <Link href="/rooms" className="mono text-xs text-amber-300 inline-flex items-center gap-1 mt-3">
            open rooms <ArrowRight className="w-3 h-3" aria-hidden />
          </Link>
        </div>
      </section>

      <JoinBanner />
    </div>
  );
}
