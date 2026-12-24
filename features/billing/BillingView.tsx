"use client";

import { useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Page, PageHeader } from "@/components/ui/Page";
import { useAuth } from "@/lib/auth-context";
import { useConfirm } from "@/lib/confirm-context";
import { FREE_MAX_MB, FREE_MAX_UPLOADS, FREE_REVIEWS_PER_DAY, PRO_MAX_MB } from "@/lib/constants";
import { errorMessage } from "@/lib/format";
import { cn } from "@/lib/utils";
import { setPlan } from "@/services/account";

const FREE = [`Up to ${FREE_MAX_UPLOADS} projects`, `${FREE_MAX_MB}MB max file size`, `${FREE_REVIEWS_PER_DAY} reviews per day`];
const PRO = ["Unlimited projects", `${PRO_MAX_MB}MB max file size`, "No review limit"];

export default function BillingView() {
  const { user, userProfile, loading, refreshProfile, openAuth, toast } = useAuth();
  const confirm = useConfirm();
  const [busy, setBusy] = useState(false);
  const isPro = userProfile?.subscription_status === "active";

  const change = async (status: "active" | "inactive") => {
    if (status === "inactive") {
      const yes = await confirm({
        title: "Go back to Free?",
        message: `You keep your projects, but the Free limits apply again: ${FREE_MAX_UPLOADS} projects and ${FREE_MAX_MB}MB per file.`,
        confirm: "Downgrade",
      });
      if (!yes) return;
    }
    setBusy(true);
    try {
      // No payment provider is connected yet, so no money moves.
      await setPlan(status);
      await refreshProfile();
      toast(status === "active" ? "You're on Pro (demo, no charge)." : "Back on the Free plan.", "success");
    } catch (e) {
      toast(errorMessage(e, "Couldn't change plan. Try again."), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page narrow>
      <PageHeader title="Plans" intro="Start free. Go Pro when you need more room. Pro is a demo for now: it unlocks right away and nothing is charged." />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Plan name="Free" price="$0" features={FREE} current={!!user && !isPro}>
          {!user ? (
            <Button variant="ghost" disabled={loading} onClick={() => openAuth("signup")}>Sign up free</Button>
          ) : (
            isPro && <Button variant="ghost" loading={busy} onClick={() => change("inactive")}>Downgrade to Free</Button>
          )}
        </Plan>
        <Plan name="Pro" price="$9" features={PRO} current={isPro} highlight>
          {!isPro && (
            <Button loading={busy} disabled={loading} onClick={() => (user ? change("active") : openAuth("login"))}>
              {user ? "Upgrade to Pro" : "Log in to upgrade"}
            </Button>
          )}
        </Plan>
      </div>
    </Page>
  );
}

function Plan({ name, price, features, current, highlight, children }: { name: string; price: string; features: string[]; current: boolean; highlight?: boolean; children: ReactNode }) {
  return (
    <section className={cn("card p-7 flex flex-col relative overflow-hidden", current ? "border-acid" : highlight && "border-ghost")}>
      {highlight && <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-ghost/30 blur-3xl pointer-events-none" />}
      <div className="relative flex items-center justify-between gap-3 mb-1">
        <h2 className="text-2xl font-black">{name}</h2>
        {current && <span className="chip text-acid border-acid/50"><Check className="w-3 h-3" aria-hidden /> your plan</span>}
      </div>
      <div className="relative text-4xl font-black mb-6">{price} <span className="text-base text-fog font-medium">/mo</span></div>
      <ul className="relative space-y-3 mb-8 flex-grow">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-3 text-sm"><Check className="w-5 h-5 text-acid shrink-0" aria-hidden /> {f}</li>
        ))}
      </ul>
      <div className="relative flex flex-col">{children}</div>
    </section>
  );
}
