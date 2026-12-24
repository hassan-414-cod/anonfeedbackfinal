"use client";

import { useState } from "react";
import { SAMPLE_PREVIEW } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { errorMessage } from "@/lib/format";
import { openSampleAccount } from "@/services/account";

/** One click into the sample account while the live site has no real accounts yet. */
export default function SampleLogin({ className = "btn btn-ghost" }: { className?: string }) {
  const { user, loading, refreshProfile, toast } = useAuth();
  const [busy, setBusy] = useState(false);
  if (!SAMPLE_PREVIEW || user || loading) return null;

  const enter = async () => {
    setBusy(true);
    try {
      await openSampleAccount();
      await refreshProfile();
      toast("You're in the sample account. Changes stay in this browser only.", "success");
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" className={className} disabled={busy} onClick={enter}>
      Try the sample account
    </button>
  );
}
