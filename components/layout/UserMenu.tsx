"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, CreditCard, LayoutDashboard, LogOut, Settings, ShieldCheck, UserRound, type LucideIcon } from "lucide-react";
import Avatar from "@/components/person/Avatar";
import { useAuth } from "@/lib/auth-context";
import { displayName, handleOf } from "@/lib/person";

const LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/billing", label: "Plans", icon: CreditCard },
];

/** The avatar in the navbar and the account menu under it. */
export default function UserMenu({ isStaff }: { isStaff: boolean }) {
  const { userProfile, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const isAnonymous = userProfile?.anonymous ?? userProfile?.identity_mode !== "named";
  const links = isStaff ? [...LINKS, { href: "/admin", label: "Moderation", icon: ShieldCheck }] : LINKS;
  const item = "flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-semibold hover:bg-panel-2";

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="account-menu"
        aria-label={`Your account: ${displayName(userProfile)}`}
        className="flex items-center gap-2 rounded-xl px-2 py-1 hover:bg-panel-2 text-left"
      >
        <Avatar handle={handleOf(userProfile)} size={32} />
        <span className="hidden md:block leading-tight max-w-36">
          <span className="block mono text-[9px] uppercase tracking-widest text-fog">{isAnonymous ? "Anonymous" : "Profile"}</span>
          <span className="block text-sm font-bold truncate">{displayName(userProfile) || "…"}</span>
        </span>
        <ChevronDown className={`hidden md:block w-4 h-4 text-fog transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <div id="account-menu" className="card fade-up absolute right-0 top-full mt-2 w-56 p-2 shadow-2xl">
          <div className="md:hidden px-3 py-2 text-sm font-bold truncate border-b border-line mb-1">{displayName(userProfile)}</div>
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className={item}>
              <Icon className="w-4 h-4 text-fog" aria-hidden /> {label}
            </Link>
          ))}
          <button type="button" onClick={logout} className={`${item} text-alert border-t border-line rounded-t-none mt-1`}>
            <LogOut className="w-4 h-4" aria-hidden /> Log out
          </button>
        </div>
      )}
    </div>
  );
}
