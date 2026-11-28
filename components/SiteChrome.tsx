"use client";

import { MOCK_MODE } from "@/lib/api";

/** A small strip while sample-data mode is on, so nobody mistakes it for real data. */
export default function SiteChrome() {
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
