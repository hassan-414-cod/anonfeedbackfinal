"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, LogOut, Moon, Pencil, RefreshCw, Sun, Trash2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Loading } from "@/components/ui/Feedback";
import { ChoiceCard } from "@/components/ui/Fields";
import { Page, PageHeader } from "@/components/ui/Page";
import Gate from "@/features/auth/Gate";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/lib/auth-context";
import { useConfirm } from "@/lib/confirm-context";
import { errorMessage } from "@/lib/format";
import { displayName, handleOf, isAnonymous } from "@/lib/person";
import { newHandle, sendPasswordReset } from "@/services/account";
import DeleteAccountDialog from "./DeleteAccountDialog";

export default function SettingsView() {
  const { user, userProfile, refreshProfile, logout, toast } = useAuth();
  const confirm = useConfirm();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [busy, setBusy] = useState<"handle" | "password" | null>(null);
  const [deleting, setDeleting] = useState(false);

  if (!user) return <Gate message="Log in to change your settings." />;
  if (!userProfile) return <Loading />;

  const run = async (what: "handle" | "password", action: () => Promise<unknown>, done: string) => {
    setBusy(what);
    try {
      await action();
      toast(done, "success");
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusy(null);
    }
  };

  const changeHandle = async () => {
    const yes = await confirm({
      title: "Get a new random handle?",
      message: `Your projects and feedback will show the new one, and links to ${handleOf(userProfile)} stop working.`,
      confirm: "Get a new handle",
    });
    if (!yes) return;
    run("handle", async () => {
      await newHandle();
      await refreshProfile();
    }, "New handle assigned.");
  };

  const isPro = userProfile.subscription_status === "active";
  return (
    <Page narrow>
      <PageHeader title="Settings" />
      <div className="space-y-6">
        <Section title="Account">
          <Row label="Email" text="Never shown to anyone."><span className="text-sm break-all">{user.email || "–"}</span></Row>
          <Row label="Shown as" text={isAnonymous(userProfile) ? "You're anonymous: people see your handle." : "People see your name and profile."}>
            <span className="text-sm font-bold break-all">{displayName(userProfile)}</span>
            <ButtonLink href="/profile/edit" variant="ghost" size="sm"><Pencil className="w-4 h-4" /> Edit profile</ButtonLink>
          </Row>
          <Row label="Anonymous handle" text="Used in chat rooms, and everywhere when you're anonymous.">
            <span className="mono text-sm">{handleOf(userProfile)}</span>
            <Button variant="ghost" size="sm" loading={busy === "handle"} onClick={changeHandle}>
              {busy !== "handle" && <RefreshCw className="w-4 h-4" />} New handle
            </Button>
          </Row>
          <Row label="Plan" text={isPro ? "Pro limits are on." : "You're on the Free plan."}>
            <ButtonLink href="/billing" variant="ghost" size="sm">{isPro ? "Manage plan" : "See Pro"}</ButtonLink>
          </Row>
        </Section>

        <Section title="Appearance">
          <div className="grid sm:grid-cols-2 gap-3 pt-5" role="group" aria-label="Theme">
            <ChoiceCard icon={Moon} title="Dark" text="Easy on the eyes at night." selected={theme === "dark"} onSelect={() => setTheme("dark")} />
            <ChoiceCard icon={Sun} title="Light" text="Clear in bright rooms." selected={theme === "light"} onSelect={() => setTheme("light")} />
          </div>
        </Section>

        <Section title="Security">
          <Row label="Password" text="We email you a link to choose a new one.">
            <Button
              variant="ghost"
              size="sm"
              loading={busy === "password"}
              disabled={!user.email}
              onClick={() => run("password", () => sendPasswordReset(user.email!), "Check your email for the link.")}
            >
              {busy !== "password" && <KeyRound className="w-4 h-4" />} Send reset link
            </Button>
          </Row>
          <Row label="Log out" text="On this device.">
            <Button variant="ghost" size="sm" onClick={logout}><LogOut className="w-4 h-4" /> Log out</Button>
          </Row>
        </Section>

        <Section title="Delete account">
          <Row label="Delete my account" text="Removes your account for good. This can't be undone.">
            <Button variant="alert" size="sm" onClick={() => setDeleting(true)}><Trash2 className="w-4 h-4" /> Delete account</Button>
          </Row>
        </Section>
      </div>
      {deleting && (
        <DeleteAccountDialog
          onClose={() => setDeleting(false)}
          onDeleted={async () => {
            await refreshProfile();
            router.push("/");
          }}
        />
      )}
    </Page>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card p-5 sm:p-7">
      <h2 className="text-lg font-black">{title}</h2>
      <div className="divide-y divide-line">{children}</div>
    </section>
  );
}

function Row({ label, text, children }: { label: string; text: string; children: ReactNode }) {
  return (
    <div className="py-4 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <div className="font-bold text-sm">{label}</div>
        <div className="text-xs text-fog">{text}</div>
      </div>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}
