"use client";

import { MOCK_MODE, SAMPLE_PREVIEW } from "@/lib/api";
import SampleLogin from "@/features/auth/SampleLogin";

/** A small strip while sample data is showing, so nobody mistakes it for real data. On phones it is a bar above the navbar, so it never covers a chat box. */
export default function SiteChrome() {
  if (!MOCK_MODE && !SAMPLE_PREVIEW) return null;
  return (
    <div data-sample-strip className="max-sm:order-first max-sm:justify-center max-sm:border-b sm:fixed sm:bottom-3 sm:left-3 sm:z-[90] sm:rounded-full sm:border sm:backdrop-blur flex items-center gap-2 border-amber-400/40 bg-ink/90 px-3 py-1.5 text-[11px] mono text-amber-300">
      {SAMPLE_PREVIEW ? "preview · sample projects" : "sample data"}
      <SampleLogin className="underline hover:text-paper" />
      <button
        className="underline hover:text-paper"
        onClick={async () => {
          const { resetMockData } = await import("@/mocks/api");
          resetMockData();
          window.location.reload();
        }}
      >
        reset
      </button>
    </div>
  );
}
