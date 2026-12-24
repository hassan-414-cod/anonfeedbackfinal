"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, Upload, X } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Count } from "@/components/ui/Tabs";
import { useActivity } from "@/features/activity/activity-context";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import Logo from "./Logo";
import { MAIN_LINKS, MORE_LINKS, UPLOAD_HREF } from "./nav-links";
import ThemeToggle from "./ThemeToggle";
import UserMenu from "./UserMenu";

export default function Navbar() {
  const { user, logout, openAuth, loading } = useAuth();
  const { items, unreadMessages } = useActivity();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const isStaff = !!user?.role && user.role !== "user";
  const count = (href: string) => (href === "/messages" ? unreadMessages : 0);
  const mobile = "px-3 py-3 rounded-lg font-semibold flex items-center gap-2 text-left";

  return (
    <header className="sticky top-0 z-50 bg-ink/80 backdrop-blur-xl border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-5 min-w-0">
          <Logo />
          <nav className="hidden xl:flex items-center" aria-label="Main">
            {MAIN_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5",
                  isActive(l.href) ? "text-acid bg-acid/10" : "text-fog hover:text-paper hover:bg-panel-2",
                )}
              >
                {l.label}
                <Count value={count(l.href)} />
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <ThemeToggle className="max-sm:hidden" />
          {user && (
            <Link
              href="/notifications"
              aria-label={items.length ? `Notifications: ${items.length} waiting` : "Notifications"}
              title="Notifications"
              className="relative p-2 rounded-lg text-fog hover:text-paper hover:bg-panel-2"
            >
              <Bell className="w-5 h-5" />
              <Count value={items.length} className="absolute -top-0.5 -right-0.5 min-w-4 h-4 text-[10px]" />
            </Link>
          )}
          <ButtonLink href={UPLOAD_HREF} className="max-sm:hidden">
            <Upload className="w-4 h-4" /> Upload project
          </ButtonLink>

          {user ? (
            <UserMenu isStaff={isStaff} />
          ) : (
            !loading && (
              <>
                <Button variant="ghost" onClick={() => openAuth("login")} className="max-sm:hidden">Log in</Button>
                <Button onClick={() => openAuth("signup")} className="bg-ghost text-white hover:brightness-110 max-sm:px-3">Sign up</Button>
              </>
            )
          )}

          <button
            type="button"
            className="xl:hidden p-2 rounded-lg text-paper hover:bg-panel-2"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="xl:hidden border-t border-line bg-ink fade-up max-h-[calc(100dvh-4rem)] overflow-y-auto">
          <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-col" aria-label="Menu">
            {[...MAIN_LINKS, ...MORE_LINKS].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={cn(mobile, isActive(l.href) && "text-acid")}
              >
                {l.label}
                <Count value={count(l.href)} />
              </Link>
            ))}
            <Link href={UPLOAD_HREF} onClick={() => setOpen(false)} className={cn(mobile, "text-acid")}>
              <Upload className="w-4 h-4" /> Upload project
            </Link>
            <ThemeToggle showLabel className={cn(mobile, "sm:hidden")} />
            {user ? (
              <>
                <Link href="/profile" className={mobile}>Profile</Link>
                <Link href="/settings" className={mobile}>Settings</Link>
                {isStaff && <Link href="/admin" className={mobile}>Moderation</Link>}
                <button type="button" onClick={logout} className={cn(mobile, "text-alert")}>Log out</button>
              </>
            ) : (
              <button type="button" onClick={() => openAuth("login")} className={mobile}>Log in</button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
