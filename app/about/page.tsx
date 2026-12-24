import type { Metadata } from "next";
import { EyeOff, Handshake, Lock, MessageCircle, ShieldCheck, Star, Upload, Users } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Page } from "@/components/ui/Page";
import { FREE_MAX_MB, FREE_MAX_UPLOADS, FREE_REVIEWS_PER_DAY } from "@/lib/constants";

export const metadata: Metadata = {
  title: "How it works",
  description: "Share a project, get feedback from people who work in the field, connect and sell. With your name or without it.",
};

const POINTS = [
  { icon: Upload, title: "Share work from any field", text: "Finance models, logistics plans, marketing campaigns, designs, code, research or just an idea. Links, documents, images, video or code." },
  { icon: Star, title: "Real feedback, not AI", text: "People who work in the field like your project, comment, and say what's good, what to fix and what to do next. You mark the helpful ones." },
  { icon: EyeOff, title: "Your name, or a handle", text: "Show your real name and designation to build a reputation, or stay anonymous with a random handle like NeonFox#4821. Switch any time." },
  { icon: Lock, title: "You control your work", text: "Keep a project public or hidden, and choose whether people can download your files, only view them, or not see them at all." },
  { icon: Users, title: "Connect with people", text: "Find people by field, designation or company and send a connection request. Your network is where the real help happens." },
  { icon: MessageCircle, title: "Chat one-to-one or in rooms", text: "Message anyone directly to share details, or join open rooms for design, code, startup ideas and more." },
  { icon: Handshake, title: "Sell your projects", text: "Put a price on a project. Buyers send you offers, and you agree the details in chat. Never share passwords or card numbers in chat." },
  { icon: ShieldCheck, title: "Report abuse", text: "Every project, comment and message can be reported, so the community stays useful instead of toxic." },
];

const FAQ = [
  { q: "Do I have to show my real name?", a: "No. You choose when you set up your profile: show your name, or appear only as a random handle. Your email is never shown either way." },
  { q: "What can I put in designation and company?", a: "Whatever describes you: Analyst, Student, Founder, Freelancer. Company is optional." },
  { q: "Who can see my project?", a: "Public projects appear in Explore and on your profile. Hidden projects are visible only to you until you make them public." },
  { q: "How does selling work?", a: "Mark a project as for sale and set a price (or 'on request'). Buyers send you an offer, which you accept or decline in your dashboard. You agree payment and hand-over between you." },
  { q: "What are the free limits?", a: `${FREE_MAX_UPLOADS} projects, ${FREE_MAX_MB}MB per file and ${FREE_REVIEWS_PER_DAY} reviews per 24 hours. Pro gives you more of all three.` },
];

export default function AboutPage() {
  return (
    <Page>
      <div className="chip mb-4 self-start"><span className="live-dot" /> how it works</div>
      <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight mb-4">
        Grow with feedback from <span className="text-acid">real people.</span>
      </h1>
      <p className="text-fog text-lg max-w-2xl mb-12">
        Instead of asking an AI, share your project with people who have done the work. Get honest guidance, meet people in your field, and sell what you build.
      </p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
        {POINTS.map((p) => (
          <div key={p.title} className="card p-6">
            <p.icon className="w-6 h-6 text-acid mb-4" aria-hidden />
            <h2 className="font-bold text-lg mb-1">{p.title}</h2>
            <p className="text-sm text-fog">{p.text}</p>
          </div>
        ))}
      </div>

      <h2 className="text-2xl font-black mb-5">FAQ</h2>
      <div className="space-y-3 mb-12">
        {FAQ.map((f) => (
          <details key={f.q} className="card p-5 group">
            <summary className="font-bold cursor-pointer list-none flex justify-between gap-4">
              {f.q} <span className="text-acid group-open:rotate-45 transition-transform" aria-hidden>+</span>
            </summary>
            <p className="text-fog text-sm mt-3">{f.a}</p>
          </details>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/projects?tab=new">Share a project</ButtonLink>
        <ButtonLink href="/feed" variant="ghost">Explore projects</ButtonLink>
        <ButtonLink href="/network" variant="ghost">Find people</ButtonLink>
      </div>
    </Page>
  );
}
