"use client";

import { api, SAMPLE_PREVIEW } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

/** One click into the sample account while the live site has no real accounts yet. */
export default function SampleLogin({ className = "btn btn-ghost" }: { className?: string }) {
  const { user, loading, refreshProfile, toast } = useAuth();
  if (!SAMPLE_PREVIEW || user || loading) return null;
  return (
    <button
      className={className}
      onClick={async () => {
        await api("/auth/sample", { method: "POST" });
        await refreshProfile();
        toast("You're in the sample account. Changes stay in this browser only.", "success");
      }}
    >
      Try the sample account
    </button>
  );
}
