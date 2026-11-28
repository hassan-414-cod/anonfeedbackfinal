"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { MOCK_MODE } from "@/lib/api";

/**
 * Sends new accounts to /onboarding until their profile is set up, and shows a small
 * strip while sample-data mode is on so nobody mistakes it for real data.
 */
export default function SiteChrome() {
  const { user, userProfile } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Only when the API explicitly says the profile isn't set up yet.
    if (user && userProfile?.onboarded === false && pathname !== "/onboarding") router.replace("/onboarding");
  }, [user, userProfile?.onboarded, pathname, router]);

  if (!MOCK_MODE) return null;
  return (
    <div className="fixed bottom-3 left-3 z-[90] flex items-center gap-2 rounded-full border border-amber-400/40 bg-ink/90 backdrop-blur px-3 py-1.5 text-[11px] mono text-amber-300">
      sample data
      <button
        className="underline hover:text-paper"
        onClick={async () => {
          const { resetMockData } = await import("@/lib/mock-api");
          resetMockData();
          window.location.reload();
        }}
      >
        reset
      </button>
    </div>
  );
}
