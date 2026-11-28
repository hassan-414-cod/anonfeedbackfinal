"use client";

import Link from "next/link";
import { ArrowRight, LogIn, Upload, UserPlus } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { displayName } from "@/lib/helpers";

/**
 * Landing page while only the account and upload modules are live (see lib/features.ts).
 * It makes no API calls. The full home page is on the `ex-master-ui` branch.
 */
export default function HomePage() {
  const { user, userProfile, openAuth } = useAuth();

  return (
    <div className="w-full flex-grow flex flex-col px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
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
            {user ? `signed in as ${displayName(userProfile)}` : "real people · real feedback"}
          </div>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black leading-[1.02] tracking-tight mb-6">
            Stop asking AI.
            <br />
            <span className="text-acid">Ask people who&apos;ve done it.</span>
          </h1>
          <p className="text-fog text-base sm:text-xl max-w-2xl mb-8 leading-relaxed">
            Share a project from any field: finance, logistics, marketing, IT, design, or a raw idea, and get honest
            feedback from people who work in it. Use your name, or stay anonymous.
          </p>
          <div className="flex flex-wrap gap-3">
            {user ? (
              <Link href="/projects?tab=new" className="btn btn-acid h-12 px-6">
                Upload a project <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <button onClick={() => openAuth("signup")} className="btn btn-acid h-12 px-6">
                  Create an account <ArrowRight className="w-4 h-4" />
                </button>
                <button onClick={() => openAuth("login")} className="btn btn-ghost h-12 px-6">
                  Log in
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-4 mb-6">
        <div className="card p-6">
          {user ? <LogIn className="w-7 h-7 text-ghost mb-4" /> : <UserPlus className="w-7 h-7 text-ghost mb-4" />}
          <h2 className="text-lg font-bold mb-1">1. Your account</h2>
          <p className="text-sm text-fog mb-4">
            Sign up, then set up your profile: your field and designation, with your real name or a random handle.
          </p>
          {!user && (
            <button onClick={() => openAuth("signup")} className="btn btn-ghost">Sign up</button>
          )}
        </div>
        <div className="card p-6">
          <Upload className="w-7 h-7 text-acid mb-4" />
          <h2 className="text-lg font-bold mb-1">2. Upload a project</h2>
          <p className="text-sm text-fog mb-4">
            A link, document, image, video or code. Choose who can see it, whether people can download it, and if it&apos;s for sale.
          </p>
          <Link href="/projects?tab=new" className="btn btn-ghost">Upload a project</Link>
        </div>
      </section>
    </div>
  );
}
