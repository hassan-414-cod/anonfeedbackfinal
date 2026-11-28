"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Upload, Menu, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import Avatar from "./Avatar";
import { displayName } from "@/lib/helpers";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

/**
 * Only the live modules are linked (see lib/features.ts): account (sign up / log in) and
 * uploading a project. Explore, Network, Messages, Rooms, Profile etc. come back here
 * when they're switched on again; the full navbar is on the `ex-master-ui` branch.
 */
export default function Navbar() {
  const { user, userProfile, logout, openAuth, loading } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-50 bg-ink/80 backdrop-blur-xl border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Logo />

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Link href="/projects?tab=new" className="btn btn-acid hidden sm:inline-flex">
            <Upload className="w-4 h-4" /> Upload project
          </Link>

          {user ? (
            <>
              <div className="flex items-center gap-2 px-2 py-1" aria-label="Signed in">
                <Avatar handle={userProfile?.anonymous_handle} size={32} />
                <div className="hidden md:block leading-tight max-w-36">
                  <div className="mono text-[9px] uppercase tracking-widest text-fog">
                    {userProfile?.identity_mode === "named" ? "Signed in" : "Anonymous"}
                  </div>
                  <div className="text-sm font-bold truncate">{displayName(userProfile) || "…"}</div>
                </div>
              </div>
              <button
                onClick={logout}
                aria-label="Log out"
                className="hidden sm:inline-flex text-fog hover:text-paper p-2 rounded-lg hover:bg-panel-2"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </>
          ) : (
            !loading && (
              <>
                <button onClick={() => openAuth("login")} className="hidden sm:inline-flex btn btn-ghost">
                  Log in
                </button>
                <button onClick={() => openAuth("signup")} className="btn bg-ghost text-white hover:brightness-110">
                  Sign up
                </button>
              </>
            )
          )}

          <button
            className="sm:hidden p-2 rounded-lg text-paper hover:bg-panel-2"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="sm:hidden border-t border-line bg-ink fade-up">
          <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-col" aria-label="Mobile">
            <Link href="/projects?tab=new" className="px-3 py-3 rounded-lg font-semibold text-acid">
              + Upload project
            </Link>
            {user ? (
              <button onClick={logout} className="px-3 py-3 rounded-lg font-semibold text-left text-alert">
                Log out
              </button>
            ) : (
              <button onClick={() => openAuth("login")} className="px-3 py-3 rounded-lg font-semibold text-left">
                Log in
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
